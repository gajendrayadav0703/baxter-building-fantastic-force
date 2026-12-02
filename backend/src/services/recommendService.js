import { Assignment } from '../models/Assignment.js';
import { Hero } from '../models/Hero.js';
import { Mission } from '../models/Mission.js';
import {
  detectHeroConflicts,
  evaluateHeroConflicts,
  syncExpiredHeroRecoveries,
} from './conflictService.js';
import { syncExpiredMissions } from './missionExpiryService.js';

const THREAT_MIN_POWER = {
  low: 65,
  moderate: 75,
  high: 85,
  omega: 90,
};

function findMatchingHeroSkill(heroSkills = [], reqSkillName = '') {
  const target = reqSkillName.trim().toLowerCase();
  if (!target) return null;

  const exact = heroSkills.find((s) => s.name.toLowerCase() === target);
  if (exact) return exact;

  return (
    heroSkills.find((s) => {
      const name = s.name.toLowerCase();
      return name.includes(target) || target.includes(name);
    }) || null
  );
}

/**
 * Computes transparent 0-100 fit score for a hero against mission parameters.
 * Weights:
 * 1. Skill Match (up to 45 pts)
 * 2. Power Level Suitability (up to 25 pts)
 * 3. Availability & Conflict status (up to 20 pts, -25 penalty if conflicted)
 * 4. Workload Balance (up to 10 pts)
 */
export function evaluateHeroFit(hero, missionParams, conflictResult, activeAssignmentsCount = 0) {
  let fitScore = 0;
  const reasons = [];

  const requiredSkills = Array.isArray(missionParams.requiredSkills)
    ? missionParams.requiredSkills.map((s) =>
        typeof s === 'string' ? { name: s, minLevel: 7 } : s
      )
    : [];

  // 1. Skill Match (up to 45 pts)
  let skillScore = 0;
  if (requiredSkills.length > 0) {
    let matchedCount = 0;
    let levelTotal = 0;

    for (const reqSkill of requiredSkills) {
      const heroSkill = findMatchingHeroSkill(hero.skills, reqSkill.name);
      if (heroSkill) {
        matchedCount++;
        const minLvl = reqSkill.minLevel || 6;
        levelTotal += heroSkill.level >= minLvl ? 1 : heroSkill.level / minLvl;
      }
    }

    const matchRatio = matchedCount / requiredSkills.length;
    const levelRatio = levelTotal / requiredSkills.length;
    skillScore = Math.round(matchRatio * 25 + levelRatio * 20);
    fitScore += skillScore;

    if (matchedCount > 0) {
      reasons.push(
        `Matches ${matchedCount}/${requiredSkills.length} required capabilities (+${skillScore} pts)`
      );
    } else {
      reasons.push('No direct specialization overlap (+0 pts)');
    }
  } else {
    skillScore = 35;
    fitScore += skillScore;
    reasons.push('General tactical competence (+35 pts)');
  }

  // 2. Power Level Suitability (up to 25 pts)
  const threatFallback = THREAT_MIN_POWER[missionParams.threatLevel] || 75;
  const minPower = Number(missionParams.minPowerLevel) || threatFallback;
  let powerScore = 0;

  if (hero.powerLevel >= minPower) {
    const surplus = Math.min(10, Math.round((hero.powerLevel - minPower) / 2));
    powerScore = 15 + surplus;
    fitScore += powerScore;
    reasons.push(
      `Power ${hero.powerLevel} meets ${minPower} ${missionParams.threatLevel || 'mission'} threshold (+${powerScore} pts)`
    );
  } else {
    const deficitRatio = hero.powerLevel / minPower;
    powerScore = Math.round(15 * deficitRatio);
    fitScore += powerScore;
    reasons.push(
      `Power ${hero.powerLevel} below ${minPower} threshold (+${powerScore} pts)`
    );
  }

  // 3. Availability & Conflict Check (up to 20 pts)
  let availabilityScore = 0;
  if (missionParams.isAssignedToCurrent) {
    availabilityScore = 20;
    fitScore += availabilityScore;
    reasons.push('Currently deployed as selected Best-Fit operative (+20 pts)');
  } else if (!conflictResult.hasConflict && hero.availabilityStatus === 'available') {
    availabilityScore = 20;
    fitScore += availabilityScore;
    reasons.push('Zero schedule conflicts & ready for deployment (+20 pts)');
  } else if (!conflictResult.hasConflict && hero.availabilityStatus === 'on_mission') {
    availabilityScore = 10;
    fitScore += availabilityScore;
    reasons.push('Multi-mission capacity available without time clash (+10 pts)');
  } else if (conflictResult.hasConflict) {
    fitScore = Math.max(0, fitScore - 25);
    reasons.push('Operational or recovery conflict detected (-25 pts)');
  }

  // 4. Workload Balance & Priority Reserve (up to 10 pts)
  let workloadScore = 0;
  const maxConcurrent = hero.maxConcurrentMissions || 1;
  if (missionParams.isAssignedToCurrent) {
    workloadScore = 10;
    fitScore += workloadScore;
    reasons.push('Primary mission allocation active (+10 pts)');
  } else if (!conflictResult.hasConflict && activeAssignmentsCount === 0 && hero.availabilityStatus === 'available') {
    workloadScore = 10;
    fitScore += workloadScore;
    reasons.push('Optimal fatigue & workload reserve (+10 pts)');
  } else if (!conflictResult.hasConflict && activeAssignmentsCount < maxConcurrent) {
    workloadScore = 5;
    fitScore += workloadScore;
    reasons.push('Partial workload capacity remaining (+5 pts)');
  }

  const finalScore = Math.min(100, Math.max(0, fitScore));

  return {
    fitScore: finalScore,
    scoreBreakdown: {
      skillScore,
      powerScore,
      availabilityScore,
      workloadScore,
    },
    reasons,
    hasConflict: conflictResult.hasConflict,
    conflictReasons: conflictResult.reasons,
  };
}

export function rankRecommendations(scoredHeroes, requiredTeamSize = 1, assignedCount = 0) {
  const sorted = [...scoredHeroes].sort((a, b) => {
    if (a.isAssigned !== b.isAssigned) {
      return a.isAssigned ? -1 : 1;
    }
    if (a.hasConflict !== b.hasConflict) {
      return a.hasConflict ? 1 : -1;
    }
    return b.fitScore - a.fitScore;
  });

  const targetSize = Math.max(1, Number(requiredTeamSize) || 1);
  let recommendedRemaining = Math.max(0, targetSize - Number(assignedCount || 0));

  return sorted.map((item) => {
    const canRecommend = !item.hasConflict && !item.isAssigned && recommendedRemaining > 0;
    if (canRecommend) {
      recommendedRemaining -= 1;
    }
    return {
      ...item,
      isRecommended: canRecommend,
    };
  });
}

export async function getBestFitRecommendations(missionId) {
  await syncExpiredMissions();
  await syncExpiredHeroRecoveries();

  const mission = await Mission.findById(missionId);
  if (!mission) {
    throw new Error('Mission not found');
  }

  const allHeroes = await Hero.find();
  const scoredHeroes = [];

  for (const hero of allHeroes) {
    const isAssigned = Boolean(
      mission.assignedHeroes?.some((h) => h.toString() === hero._id.toString())
    );
    const [conflictResult, activeCount] = await Promise.all([
      detectHeroConflicts(hero._id, mission._id),
      Assignment.countDocuments({ heroId: hero._id, status: 'active' }),
    ]);

    const effectiveConflict = isAssigned
      ? { hasConflict: false, reasons: [], conflictingMissions: [] }
      : conflictResult;

    const evaluation = evaluateHeroFit(
      hero,
      {
        ...mission.toObject(),
        isAssignedToCurrent: isAssigned,
      },
      effectiveConflict,
      activeCount
    );

    scoredHeroes.push({
      hero: {
        _id: hero._id,
        codename: hero.codename,
        realName: hero.realName,
        powerLevel: hero.powerLevel,
        divisionRole: hero.divisionRole,
        availabilityStatus: hero.availabilityStatus,
        skills: hero.skills,
        missionsCompleted: hero.missionsCompleted,
        missionsFailed: hero.missionsFailed || 0,
        rating: hero.rating ?? 95,
      },
      ...evaluation,
      isAssigned,
    });
  }

  const assignedCount = mission.assignedHeroes?.length || 0;
  return rankRecommendations(scoredHeroes, mission.requiredTeamSize, assignedCount);
}

export async function previewBestFitRecommendations(missionParams) {
  await syncExpiredMissions();
  await syncExpiredHeroRecoveries();

  const allHeroes = await Hero.find();
  const scoredHeroes = [];

  const targetMission = {
    threatLevel: missionParams.threatLevel || 'moderate',
    priority: missionParams.priority || 'urgent',
    minPowerLevel:
      Number(missionParams.minPowerLevel) || THREAT_MIN_POWER[missionParams.threatLevel] || 75,
    requiredSkills: missionParams.requiredSkills || [],
    requiredTeamSize: Number(missionParams.requiredTeamSize) || 1,
    startTime: missionParams.startTime ? new Date(missionParams.startTime) : new Date(),
    endTime: missionParams.endTime
      ? new Date(missionParams.endTime)
      : new Date(Date.now() + (Number(missionParams.durationHours) || 4) * 60 * 60 * 1000),
  };

  for (const hero of allHeroes) {
    const activeAssignments = await Assignment.find({
      heroId: hero._id,
      status: 'active',
    }).populate('missionId');

    const conflictResult = evaluateHeroConflicts(hero, targetMission, activeAssignments, false);
    const evaluation = evaluateHeroFit(
      hero,
      targetMission,
      conflictResult,
      activeAssignments.length
    );

    scoredHeroes.push({
      hero: {
        _id: hero._id,
        codename: hero.codename,
        realName: hero.realName,
        powerLevel: hero.powerLevel,
        divisionRole: hero.divisionRole,
        availabilityStatus: hero.availabilityStatus,
        skills: hero.skills,
        missionsCompleted: hero.missionsCompleted,
        missionsFailed: hero.missionsFailed || 0,
        rating: hero.rating ?? 95,
      },
      ...evaluation,
      isAssigned: false,
    });
  }

  return rankRecommendations(scoredHeroes, targetMission.requiredTeamSize);
}
