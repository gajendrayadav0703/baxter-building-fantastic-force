import { Assignment } from '../models/Assignment.js';
import { Hero } from '../models/Hero.js';
import { Mission } from '../models/Mission.js';
import { syncExpiredHeroRecoveries } from './conflictService.js';
import { syncExpiredMissions } from './missionExpiryService.js';

export async function getThreatIntelligenceAnalytics() {
  await syncExpiredMissions();
  await syncExpiredHeroRecoveries();

  const [
    totalMissions,
    activeMissions,
    completedMissions,
    plannedMissions,
    failedMissions,
    totalHeroes,
    availableHeroes,
    onMissionHeroes,
    restingHeroes,
  ] = await Promise.all([
    Mission.countDocuments(),
    Mission.countDocuments({ status: 'active' }),
    Mission.countDocuments({ status: 'completed' }),
    Mission.countDocuments({ status: 'planned' }),
    Mission.countDocuments({ status: 'failed' }),
    Hero.countDocuments(),
    Hero.countDocuments({ availabilityStatus: 'available' }),
    Hero.countDocuments({ availabilityStatus: 'on_mission' }),
    Hero.countDocuments({ availabilityStatus: 'resting' }),
  ]);

  // Aggregation: threat breakdown
  const threatCounts = await Mission.aggregate([
    { $group: { _id: '$threatLevel', count: { $sum: 1 } } },
  ]);
  const threatMap = { low: 0, moderate: 0, high: 0, omega: 0 };
  threatCounts.forEach((t) => {
    if (t._id) threatMap[t._id] = t.count;
  });

  // Aggregation: category breakdown
  const categoryCounts = await Mission.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const categoryMap = { fire: 0, flood: 0, attack: 0, medical: 0, tech: 0, other: 0 };
  categoryCounts.forEach((c) => {
    if (c._id) categoryMap[c._id] = c.count;
  });

  const heroUtilization = totalHeroes > 0 ? Math.round((onMissionHeroes / totalHeroes) * 100) : 0;
  const resolutionRate = totalMissions > 0 ? Math.round((completedMissions / totalMissions) * 100) : 0;

  return {
    kpis: {
      totalMissions,
      activeMissions,
      completedMissions,
      plannedMissions,
      failedMissions,
      totalHeroes,
      availableHeroes,
      onMissionHeroes,
      restingHeroes,
      heroUtilization,
      resolutionRate,
    },
    threatDistribution: threatMap,
    categoryDistribution: categoryMap,
  };
}

export async function getVanguardLeaderboard() {
  await syncExpiredMissions();
  await syncExpiredHeroRecoveries();

  const leaderboard = await Hero.find()
    .sort({ rating: -1, missionsCompleted: -1, powerLevel: -1 })
    .select('codename realName divisionRole powerLevel rating availabilityStatus missionsCompleted missionsFailed skills bio')
    .limit(10);

  return leaderboard;
}

export async function getSignalHubFeed() {
  await syncExpiredMissions();
  // Aggregate recent timeline logs from all missions
  const recentMissions = await Mission.find()
    .select('title codename threatLevel status timelineLogs updatedAt')
    .sort({ updatedAt: -1 })
    .limit(8);

  const signals = [];
  recentMissions.forEach((m) => {
    if (Array.isArray(m.timelineLogs) && m.timelineLogs.length > 0) {
      m.timelineLogs.slice(-2).forEach((log) => {
        signals.push({
          id: log._id,
          missionId: m._id,
          missionTitle: m.title,
          missionCodename: m.codename,
          threatLevel: m.threatLevel,
          message: log.message,
          author: log.author,
          timestamp: log.createdAt,
        });
      });
    }
  });

  return signals.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 15);
}
