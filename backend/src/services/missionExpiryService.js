import { Assignment } from '../models/Assignment.js';
import { Hero } from '../models/Hero.js';
import { Mission } from '../models/Mission.js';

const PENALTY_BY_THREAT = {
  low: { powerDrop: 3, ratingDrop: 4 },
  moderate: { powerDrop: 4, ratingDrop: 6 },
  high: { powerDrop: 5, ratingDrop: 8 },
  omega: { powerDrop: 7, ratingDrop: 10 },
};

/**
 * Pure penalty calculator used when a hero fails to finish their mission objective before endTime.
 */
export function calculateDeadlinePenalty(hero, threatLevel = 'moderate') {
  const { powerDrop, ratingDrop } = PENALTY_BY_THREAT[threatLevel] || PENALTY_BY_THREAT.moderate;
  const currentPower = Number(hero.powerLevel) || 75;
  const currentRating = hero.rating !== undefined && hero.rating !== null ? Number(hero.rating) : 95;

  const nextPower = Math.max(40, currentPower - powerDrop);
  const nextRating = Math.max(20, currentRating - ratingDrop);

  return {
    powerDrop: currentPower - nextPower,
    ratingDrop: currentRating - nextRating,
    nextPower,
    nextRating,
  };
}

/**
 * Pure reward calculator when a hero completes a mission within deadline.
 */
export function calculateCompletionReward(hero) {
  const currentPower = Number(hero.powerLevel) || 75;
  const currentRating = hero.rating !== undefined && hero.rating !== null ? Number(hero.rating) : 95;

  return {
    nextPower: Math.min(98, currentPower + 2),
    nextRating: Math.min(100, currentRating + 3),
  };
}

/**
 * Pure partial-recovery reward when a reopened failed mission is resolved past its original deadline.
 */
export function calculateLateCompletionReward(hero) {
  const currentPower = Number(hero.powerLevel) || 75;
  const currentRating = hero.rating !== undefined && hero.rating !== null ? Number(hero.rating) : 95;

  return {
    nextPower: Math.min(98, currentPower + 1),
    nextRating: Math.min(100, currentRating + 1),
  };
}

let activeSyncPromise = null;

/**
 * Automatically fails planned/active missions whose endTime has passed,
 * releases assigned heroes, and deducts Power & Rating from incomplete operatives.
 */
export async function syncExpiredMissions() {
  if (activeSyncPromise) {
    return activeSyncPromise;
  }

  activeSyncPromise = (async () => {
    const now = new Date();
    const expiredMissions = await Mission.find({
      status: { $in: ['planned', 'active'] },
      endTime: { $lt: now },
    });

    for (const mission of expiredMissions) {
      mission.status = 'failed';

      await Assignment.updateMany(
        { missionId: mission._id, status: 'active' },
        { $set: { status: 'failed' } }
      );

      const assignedIds = (mission.assignedHeroes || []).map((id) => id.toString());
      const contribs = mission.heroContributions || [];
      const penalizedNotes = [];

      for (const hId of assignedIds) {
        const contrib = contribs.find((c) => (c.heroId?._id || c.heroId)?.toString() === hId);
        const alreadyCompletedPart = contrib && Number(contrib.progress) >= 100;

        const hero = await Hero.findById(hId);
        if (!hero) continue;

        if (!alreadyCompletedPart) {
          const penalty = calculateDeadlinePenalty(hero, mission.threatLevel);
          hero.powerLevel = penalty.nextPower;
          hero.rating = penalty.nextRating;
          hero.missionsFailed = (hero.missionsFailed || 0) + 1;
          penalizedNotes.push(
            `${hero.codename} (-${penalty.powerDrop} Power, -${penalty.ratingDrop} Rating)`
          );
        }

        const remainingActive = await Assignment.countDocuments({
          heroId: hero._id,
          status: 'active',
        });
        if (remainingActive === 0 && hero.availabilityStatus === 'on_mission') {
          hero.availabilityStatus = 'available';
        }

        await hero.save();
      }

      mission.timelineLogs.push({
        message:
          penalizedNotes.length > 0
            ? `DEADLINE EXPIRED: Mission failed at ${now.toLocaleTimeString()}. Penalties applied -> ${penalizedNotes.join(', ')}.`
            : `DEADLINE EXPIRED: Mission failed because timeframe elapsed before resolution.`,
        author: 'Nexus Command Timer',
        createdAt: now,
      });

      await mission.save();
    }

    return expiredMissions.length;
  })();

  try {
    return await activeSyncPromise;
  } finally {
    activeSyncPromise = null;
  }
}
