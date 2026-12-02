import { Assignment } from '../models/Assignment.js';
import { Hero } from '../models/Hero.js';
import { Mission } from '../models/Mission.js';

/**
 * Reconciles hero statuses and stale assignments:
 * 1. Closes any 'active' Assignment pointing to completed/aborted/failed/missing missions.
 * 2. Restores heroes stuck on 'on_mission' when they have zero ongoing active/planned missions.
 * 3. Transitions heroes out of 'resting' when all scheduled recovery windows have expired.
 */
export async function syncExpiredHeroRecoveries() {
  const now = new Date();

  // 1. Clean up stale active assignments belonging to closed or deleted missions
  const activeAssignments = await Assignment.find({ status: 'active' }).populate('missionId', 'status');
  for (const assign of activeAssignments) {
    const mStatus = assign.missionId?.status;
    if (!assign.missionId || mStatus === 'completed' || mStatus === 'aborted' || mStatus === 'failed') {
      assign.status = mStatus === 'completed' ? 'completed' : mStatus === 'failed' ? 'failed' : 'released';
      await assign.save();
    }
  }

  // 2. Fix any hero stuck in 'on_mission' with zero active/planned missions
  const onMissionHeroes = await Hero.find({ availabilityStatus: 'on_mission' });
  for (const hero of onMissionHeroes) {
    const ongoingMissionCount = await Mission.countDocuments({
      status: { $in: ['active', 'planned'] },
      assignedHeroes: hero._id,
    });

    if (ongoingMissionCount === 0) {
      const hasActiveRestWindow = (hero.unavailabilityWindows || []).some(
        (win) => new Date(win.startTime) <= now && new Date(win.endTime) > now
      );
      hero.availabilityStatus = hasActiveRestWindow ? 'resting' : 'available';
      await hero.save();
    }
  }

  // 3. Transition resting heroes whose recovery windows have all expired
  const restingHeroes = await Hero.find({ availabilityStatus: 'resting' });
  for (const hero of restingHeroes) {
    const windows = Array.isArray(hero.unavailabilityWindows) ? hero.unavailabilityWindows : [];
    const hasWindows = windows.length > 0;
    const allExpired = hasWindows && windows.every((win) => new Date(win.endTime) <= now);

    if (!allExpired) continue;

    const ongoingMissionCount = await Mission.countDocuments({
      status: { $in: ['active', 'planned'] },
      assignedHeroes: hero._id,
    });
    if (ongoingMissionCount === 0) {
      hero.availabilityStatus = 'available';
      await hero.save();
    }
  }
}

/**
 * Pure conflict evaluator shared by persisted mission checks and pre-deploy previews.
 */
export function evaluateHeroConflicts(hero, targetMission, activeAssignments = [], isAlreadyAssigned = false) {
  const reasons = [];
  const conflictingMissions = [];

  if (hero.availabilityStatus === 'resting') {
    reasons.push(`${hero.codename} is currently resting / under medical recovery.`);
  } else if (hero.availabilityStatus === 'unavailable') {
    reasons.push(`${hero.codename} is flagged as unavailable for tactical deployment.`);
  }

  const missionStart = new Date(targetMission.startTime || Date.now());
  const missionEnd = new Date(targetMission.endTime || Date.now() + 4 * 60 * 60 * 1000);

  if (Array.isArray(hero.unavailabilityWindows)) {
    for (const win of hero.unavailabilityWindows) {
      const winStart = new Date(win.startTime);
      const winEnd = new Date(win.endTime);

      if (winStart < missionEnd && winEnd > missionStart) {
        reasons.push(
          `Schedule clash with scheduled downtime (${win.reason || 'Medical'}): ${winStart.toLocaleTimeString()} to ${winEnd.toLocaleTimeString()}`
        );
        break;
      }
    }
  }

  if (isAlreadyAssigned) {
    reasons.push(`${hero.codename} is already assigned to this mission.`);
  }

  let overlappingCount = 0;
  for (const assign of activeAssignments) {
    const otherMission = assign.missionId;
    if (
      !otherMission ||
      otherMission.status === 'completed' ||
      otherMission.status === 'aborted' ||
      otherMission.status === 'failed'
    ) {
      continue;
    }

    const otherStart = new Date(otherMission.startTime);
    const otherEnd = new Date(otherMission.endTime);

    if (otherStart < missionEnd && otherEnd > missionStart) {
      overlappingCount++;
      conflictingMissions.push({
        id: otherMission._id,
        title: otherMission.title,
        codename: otherMission.codename,
        timeWindow: `${otherStart.toLocaleTimeString()} - ${otherEnd.toLocaleTimeString()}`,
      });
      reasons.push(
        `Double-booking conflict: Overlaps active operation "${otherMission.codename}: ${otherMission.title}".`
      );
    }
  }

  if (overlappingCount >= (hero.maxConcurrentMissions || 1)) {
    reasons.push(
      `Capacity limit reached: ${hero.codename} max concurrent missions is ${hero.maxConcurrentMissions || 1}.`
    );
  }

  return {
    hasConflict: reasons.length > 0,
    reasons,
    conflictingMissions,
  };
}

/**
 * Checks for operational and schedule conflicts before assigning a hero to a mission.
 * @returns {Promise<{ hasConflict: boolean, reasons: string[], conflictingMissions: any[] }>}
 */
export async function detectHeroConflicts(heroId, missionId) {
  await syncExpiredHeroRecoveries();

  const [hero, targetMission] = await Promise.all([
    Hero.findById(heroId),
    Mission.findById(missionId),
  ]);

  if (!hero) {
    return { hasConflict: true, reasons: ['Hero record not found'], conflictingMissions: [] };
  }
  if (!targetMission) {
    return { hasConflict: true, reasons: ['Target mission record not found'], conflictingMissions: [] };
  }

  const [duplicate, activeAssignments] = await Promise.all([
    Assignment.findOne({
      heroId: hero._id,
      missionId: targetMission._id,
      status: 'active',
    }),
    Assignment.find({
      heroId: hero._id,
      status: 'active',
      missionId: { $ne: targetMission._id },
    }).populate('missionId'),
  ]);

  return evaluateHeroConflicts(hero, targetMission, activeAssignments, Boolean(duplicate));
}
