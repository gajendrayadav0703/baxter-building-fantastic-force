import { Hero } from '../models/Hero.js';

function matchSkill(heroSkills = [], reqSkillName = '') {
  const target = reqSkillName.trim().toLowerCase();
  if (!target) return null;

  return (
    heroSkills.find((s) => s.name.toLowerCase() === target) ||
    heroSkills.find((s) => {
      const name = s.name.toLowerCase();
      return name.includes(target) || target.includes(name);
    }) ||
    null
  );
}

/**
 * Calculates skill-based contribution weightShares and specialized skillFocus labels
 * for every hero assigned to a mission.
 * When fewer heroes are assigned than requiredTeamSize, scales the active pool to
 * (assignedCount / requiredTeamSize) * 100% so unassigned slots reserve their share
 * and one hero cannot push the mission to 100% alone.
 */
export function computeSkillBasedContributions(
  assignedHeroDocs = [],
  requiredSkills = [],
  existingContributions = [],
  fallbackProgress = 0,
  requiredTeamSize = 1
) {
  if (!Array.isArray(assignedHeroDocs) || assignedHeroDocs.length === 0) {
    return [];
  }

  const targetSize = Math.max(assignedHeroDocs.length, Number(requiredTeamSize) || 1);
  const activePoolPercent =
    assignedHeroDocs.length >= targetSize
      ? 100
      : Math.round((assignedHeroDocs.length / targetSize) * 100);

  const existingByHeroId = new Map(
    (existingContributions || []).map((c) => [c.heroId?.toString(), c])
  );

  const rawEntries = assignedHeroDocs.map((hero) => {
    const heroIdStr = hero._id?.toString();
    const prev = existingByHeroId.get(heroIdStr);

    const matchedSkills = [];
    let skillAffinityScore = 0;

    for (const req of requiredSkills || []) {
      const reqName = typeof req === 'string' ? req : req?.name;
      const found = matchSkill(hero.skills || [], reqName);
      if (found) {
        matchedSkills.push({ name: found.name, level: found.level || 5 });
        skillAffinityScore += (found.level || 5) * 3;
      }
    }

    const sortedTopHeroSkills = [...(hero.skills || [])]
      .sort((a, b) => (b.level || 0) - (a.level || 0))
      .slice(0, 2)
      .map((s) => s.name);

    const focusNames =
      matchedSkills.length > 0
        ? matchedSkills
            .sort((a, b) => b.level - a.level)
            .slice(0, 2)
            .map((s) => s.name)
        : sortedTopHeroSkills;

    const skillFocus =
      focusNames.length > 0 ? focusNames.join(' · ') : hero.divisionRole || 'Field Vanguard';

    // Raw weight blends matched mission skills + baseline power suitability
    const rawWeight = Math.max(10, skillAffinityScore + Math.round((hero.powerLevel || 75) * 0.25));

    return {
      heroId: hero._id,
      codename: hero.codename,
      skillFocus,
      rawWeight,
      progress: prev ? prev.progress : fallbackProgress,
      lastUpdatedAt: prev ? prev.lastUpdatedAt : null,
    };
  });

  // Largest-remainder rounding so assigned weightShares sum to activePoolPercent
  const totalRaw = rawEntries.reduce((sum, item) => sum + item.rawWeight, 0) || 1;
  const exactShares = rawEntries.map((item) => (item.rawWeight / totalRaw) * activePoolPercent);
  const floored = exactShares.map((val) => Math.floor(val));
  const remainder = activePoolPercent - floored.reduce((sum, val) => sum + val, 0);

  const remaindersIdx = exactShares
    .map((val, idx) => ({ idx, frac: val - floored[idx] }))
    .sort((a, b) => b.frac - a.frac);

  for (let i = 0; i < remainder; i++) {
    floored[remaindersIdx[i % remaindersIdx.length].idx] += 1;
  }

  return rawEntries.map((item, idx) => ({
    heroId: item.heroId,
    codename: item.codename,
    skillFocus: item.skillFocus,
    weightShare: floored[idx],
    progress: item.progress,
    lastUpdatedAt: item.lastUpdatedAt,
  }));
}

/**
 * Computes combined 0-100 mission progress from weighted hero contributions.
 */
export function computeCombinedMissionProgress(contributions = []) {
  if (!Array.isArray(contributions) || contributions.length === 0) {
    return 0;
  }

  const total = contributions.reduce((sum, c) => {
    return sum + ((Number(c.progress) || 0) * (Number(c.weightShare) || 0)) / 100;
  }, 0);

  return Math.min(100, Math.max(0, Math.round(total)));
}

/**
 * Returns true ONLY when all requiredTeamSize slots are filled AND every assigned hero is at 100%.
 */
export function areAllContributionsComplete(contributions = [], requiredTeamSize = 1) {
  const targetSize = Math.max(1, Number(requiredTeamSize) || 1);
  return (
    Array.isArray(contributions) &&
    contributions.length >= targetSize &&
    contributions.every((c) => Number(c.progress) >= 100)
  );
}

/**
 * Rebalances a Mission document's heroContributions from its current assignedHeroes list
 * and updates mission.progress cleanly.
 */
export async function syncMissionContributions(mission, { resetUnseededToZero = false } = {}) {
  const heroIds = (mission.assignedHeroes || []).map((h) => h._id || h);
  if (heroIds.length === 0) {
    mission.heroContributions = [];
    return mission;
  }

  const heroDocs = await Hero.find({ _id: { $in: heroIds } });
  const heroById = new Map(heroDocs.map((h) => [h._id.toString(), h]));
  const orderedHeroes = heroIds.map((id) => heroById.get(id.toString())).filter(Boolean);

  const fallbackProgress =
    resetUnseededToZero || mission.status === 'planned' ? 0 : mission.progress || 0;

  mission.heroContributions = computeSkillBasedContributions(
    orderedHeroes,
    mission.requiredSkills || [],
    mission.heroContributions || [],
    fallbackProgress,
    mission.requiredTeamSize || 1
  );

  if (mission.heroContributions.length > 0 && mission.status !== 'completed') {
    mission.progress = computeCombinedMissionProgress(mission.heroContributions);
  }

  return mission;
}
