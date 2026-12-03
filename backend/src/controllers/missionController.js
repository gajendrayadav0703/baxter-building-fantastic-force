import { Assignment } from '../models/Assignment.js';
import { Hero } from '../models/Hero.js';
import { Mission } from '../models/Mission.js';
import {
  areAllContributionsComplete,
  computeCombinedMissionProgress,
  syncMissionContributions,
} from '../services/contributionService.js';
import {
  calculateCompletionReward,
  calculateLateCompletionReward,
  syncExpiredMissions,
} from '../services/missionExpiryService.js';

const DEFAULT_MISSIONS = [
  {
    title: 'Midtown High-Rise Inferno & Grid Lockdown',
    codename: 'OPERATION: SOLAR FLARE',
    description: 'Catastrophic fire spreading across 40 floors of Chrysler Building sector with electrical grid rupture.',
    category: 'fire',
    threatLevel: 'high',
    priority: 'urgent',
    status: 'active',
    progress: 45,
    startTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
    endTime: new Date(Date.now() + 6 * 60 * 60 * 1000),
    location: 'Midtown East, Manhattan',
    requiredSkills: [
      { name: 'Pyrokinesis', minLevel: 8 },
      { name: 'Thermal Dissipation', minLevel: 7 },
    ],
    minPowerLevel: 85,
    requiredTeamSize: 1,
    timelineLogs: [
      { message: 'Alarms triggered at Sector 4 sub-station.', author: 'Commander', createdAt: new Date(Date.now() - 110 * 60 * 1000) },
      { message: 'Evacuation corridors established on floors 10-25.', author: 'Johnny Storm', createdAt: new Date(Date.now() - 40 * 60 * 1000) },
    ],
  },
  {
    title: 'Brooklyn Bridge Structural Failure',
    codename: 'OPERATION: BEDROCK SHIELD',
    description: 'Seismic anomalies causing suspension cable snapping and structural collapse during rush hour.',
    category: 'attack',
    threatLevel: 'omega',
    priority: 'critical',
    status: 'planned',
    progress: 10,
    startTime: new Date(),
    endTime: new Date(Date.now() + 4 * 60 * 60 * 1000),
    location: 'Brooklyn Bridge, East River',
    requiredSkills: [
      { name: 'Superhuman Strength', minLevel: 9 },
      { name: 'Structural Stabilization', minLevel: 8 },
    ],
    minPowerLevel: 90,
    requiredTeamSize: 2,
    timelineLogs: [
      { message: 'Structural sensors detected 3.8 Richter vibration signature.', author: 'Commander', createdAt: new Date() },
    ],
  },
  {
    title: 'Wall Street Quantum Mainframe Cyber Infiltration',
    codename: 'OPERATION: CIPHER BREAK',
    description: 'Rogue AI decrypting Baxter satellite uplinks and city power routing nodes.',
    category: 'tech',
    threatLevel: 'moderate',
    priority: 'urgent',
    status: 'planned',
    progress: 0,
    startTime: new Date(Date.now() + 1 * 60 * 60 * 1000),
    endTime: new Date(Date.now() + 8 * 60 * 60 * 1000),
    location: 'Financial District, Lower Manhattan',
    requiredSkills: [
      { name: 'Scientific Analysis', minLevel: 8 },
      { name: 'Tactical Planning', minLevel: 7 },
    ],
    minPowerLevel: 80,
    requiredTeamSize: 1,
    timelineLogs: [
      { message: 'Firewall breach quarantined to local subnets.', author: 'Reed Richards', createdAt: new Date() },
    ],
  },
];

async function ensureMissionsHaveContributions(missions = []) {
  for (const m of missions) {
    if (!Array.isArray(m.assignedHeroes) || m.assignedHeroes.length === 0) continue;

    const targetSize = Math.max(m.assignedHeroes.length, Number(m.requiredTeamSize) || 1);
    const hasCommanderOverride = (m.timelineLogs || []).some((l) =>
      (l.message || '').includes('[Commander Override]')
    );

    // Reopen missions that were prematurely marked completed before all requiredTeamSize slots were filled
    if (
      m.status === 'completed' &&
      m.assignedHeroes.length < targetSize &&
      !hasCommanderOverride
    ) {
      m.status = 'active';
      m.heroContributions = (m.heroContributions || []).map((c) => ({
        heroId: c.heroId,
        codename: c.codename,
        skillFocus: c.skillFocus,
        weightShare: c.weightShare,
        progress: c.progress || 100,
        lastUpdatedAt: c.lastUpdatedAt || new Date(),
      }));
      await syncMissionContributions(m);
      await m.save();
      continue;
    }

    const expectedPool =
      m.assignedHeroes.length >= targetSize
        ? 100
        : Math.round((m.assignedHeroes.length / targetSize) * 100);
    const currentPool = (m.heroContributions || []).reduce(
      (sum, c) => sum + (Number(c.weightShare) || 0),
      0
    );

    const needsSync =
      !Array.isArray(m.heroContributions) ||
      m.heroContributions.length !== m.assignedHeroes.length ||
      (m.status !== 'completed' && currentPool !== expectedPool);

    if (needsSync) {
      await syncMissionContributions(m);
      await m.save();
    }
  }
}

export async function getMissions(req, res, next) {
  try {
    await syncExpiredMissions();
    const { status, threat, priority, category, search } = req.query;
    const query = {};

    // Heroes can ONLY see missions specifically allotted to them
    if (req.user?.role === 'hero') {
      const userHeroId = req.user.heroId?._id || req.user.heroId;
      if (!userHeroId) {
        return res.json({ success: true, count: 0, data: [] });
      }
      query.assignedHeroes = userHeroId;
    }

    if (status && status !== 'all') {
      query.status = status;
    }
    if (threat && threat !== 'all') {
      query.threatLevel = threat;
    }
    if (priority && priority !== 'all') {
      query.priority = priority;
    }
    if (category && category !== 'all') {
      query.category = category;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { codename: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const missions = await Mission.find(query)
      .populate('assignedHeroes', 'codename realName powerLevel availabilityStatus divisionRole')
      .sort({ createdAt: -1 });

    await ensureMissionsHaveContributions(missions);

    res.json({ success: true, count: missions.length, data: missions });
  } catch (error) {
    next(error);
  }
}

export async function getMissionById(req, res, next) {
  try {
    await syncExpiredMissions();
    const mission = await Mission.findById(req.params.id)
      .populate('assignedHeroes', 'codename realName powerLevel availabilityStatus divisionRole skills bio')
      .populate('createdBy', 'username email role');

    if (!mission) {
      return res.status(404).json({ success: false, message: 'Mission not found' });
    }

    if (req.user?.role === 'hero') {
      const userHeroId = (req.user.heroId?._id || req.user.heroId)?.toString();
      const isAllotted = mission.assignedHeroes?.some(
        (h) => (h._id || h)?.toString() === userHeroId
      );
      if (!isAllotted) {
        return res.status(403).json({
          success: false,
          message: 'Access restricted: You can only view operations allotted to you.',
        });
      }
    }

    await ensureMissionsHaveContributions([mission]);

    res.json({ success: true, data: mission });
  } catch (error) {
    next(error);
  }
}

export async function createMission(req, res, next) {
  try {
    const {
      title,
      codename,
      description,
      category,
      threatLevel,
      priority,
      status,
      startTime,
      endTime,
      location,
      requiredSkills,
      minPowerLevel,
      requiredTeamSize,
    } = req.body;

    if (!title?.trim() || !codename?.trim()) {
      return res.status(400).json({ success: false, message: 'Mission title and codename are required' });
    }

    const existing = await Mission.findOne({ codename: codename.trim().toUpperCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: `Mission codename "${codename}" already exists` });
    }

    const start = startTime ? new Date(startTime) : new Date();
    const end = new Date(endTime);

    if (end <= start) {
      return res.status(400).json({ success: false, message: 'endTime must be after startTime' });
    }

    const mission = await Mission.create({
      title,
      codename: codename.trim().toUpperCase(),
      description,
      category: category || 'other',
      threatLevel: threatLevel || 'moderate',
      priority: priority || 'routine',
      status: status || 'planned',
      startTime: start,
      endTime: end,
      location: location || 'Manhattan, New York City',
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [],
      minPowerLevel: Number(minPowerLevel) || 70,
      requiredTeamSize: Number(requiredTeamSize) || 1,
      createdBy: req.user?._id,
      timelineLogs: [
        {
          message: `Mission initialized by ${req.user?.username || 'Commander'}.`,
          author: req.user?.username || 'Commander',
          createdAt: new Date(),
        },
      ],
    });

    res.status(201).json({ success: true, message: 'Mission launched successfully', data: mission });
  } catch (error) {
    next(error);
  }
}

export async function getHeroMissions(req, res, next) {
  try {
    await syncExpiredMissions();
    const heroId = req.params.heroId;
    if (!heroId) {
      return res.status(400).json({ success: false, message: 'Hero ID is required' });
    }

    if (req.user?.role === 'hero') {
      const userHeroId = (req.user.heroId?._id || req.user.heroId)?.toString();
      if (!userHeroId || heroId.toString() !== userHeroId) {
        return res.status(403).json({
          success: false,
          message: 'Access restricted: You can only view your own allotted missions.',
        });
      }
    }

    const missions = await Mission.find({ assignedHeroes: heroId })
      .populate('assignedHeroes', 'codename realName powerLevel availabilityStatus divisionRole')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: missions.length, data: missions });
  } catch (error) {
    next(error);
  }
}

async function finalizeMissionCompletion(mission, authorName, isOverride = false) {
  mission.status = 'completed';
  mission.progress = 100;

  if (Array.isArray(mission.heroContributions)) {
    mission.heroContributions.forEach((c) => {
      c.progress = 100;
      if (!c.lastUpdatedAt) c.lastUpdatedAt = new Date();
    });
  }

  await Assignment.updateMany(
    { missionId: mission._id, status: 'active' },
    { $set: { status: 'completed' } }
  );

  const recoveryEnd = new Date(Date.now() + 45 * 60 * 1000);
  for (const hId of mission.assignedHeroes) {
    const hero = await Hero.findById(hId);
    if (!hero) continue;
    const reward = mission.isLateRecovery
      ? calculateLateCompletionReward(hero)
      : calculateCompletionReward(hero);
    hero.availabilityStatus = 'resting';
    hero.missionsCompleted = (hero.missionsCompleted || 0) + 1;
    hero.powerLevel = reward.nextPower;
    hero.rating = reward.nextRating;
    hero.unavailabilityWindows.push({
      startTime: new Date(),
      endTime: recoveryEnd,
      reason: 'Tactical Post-Mission Recovery & Decontamination',
    });
    await hero.save();
  }

  mission.timelineLogs.push({
    message: mission.isLateRecovery
      ? `Operation 100% completed (RESOLVED LATE — past original deadline). Partial recovery applied.`
      : isOverride
      ? `[Commander Override] Operation marked 100% resolved by Command.`
      : `Operation 100% completed! All squad objectives fulfilled and operatives rotated to recovery.`,
    author: authorName,
    createdAt: new Date(),
  });
}

export async function updateMissionTracking(req, res, next) {
  try {
    await syncExpiredMissions();
    const { status, progress, logMessage, heroId: bodyHeroId } = req.body;
    const mission = await Mission.findById(req.params.id);

    if (!mission) {
      return res.status(404).json({ success: false, message: 'Mission not found' });
    }

    if (mission.status === 'failed' && progress !== undefined && !(logMessage && logMessage.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Mission deadline expired and operation has failed. Progress can no longer be updated.',
      });
    }

    const authorName = req.user?.name || req.user?.username || 'Field Operative';
    const userHeroId = req.user?.heroId?._id || req.user?.heroId;
    const targetHeroId = bodyHeroId || (req.user?.role === 'hero' && userHeroId ? userHeroId.toString() : null);

    if (req.user?.role === 'hero') {
      const isAllotted = mission.assignedHeroes?.some(
        (h) => h.toString() === (userHeroId ? userHeroId.toString() : '')
      );
      if (!isAllotted) {
        return res.status(403).json({
          success: false,
          message: 'Access restricted: You can only update operations allotted to you.',
        });
      }
    }

    if (status === 'aborted' && mission.status !== 'aborted') {
      mission.status = 'aborted';
      await Assignment.updateMany(
        { missionId: mission._id, status: 'active' },
        { $set: { status: 'released' } }
      );

      for (const hId of mission.assignedHeroes) {
        const remainingActive = await Assignment.countDocuments({ heroId: hId, status: 'active' });
        if (remainingActive === 0) {
          await Hero.findByIdAndUpdate(hId, { $set: { availabilityStatus: 'available' } });
        }
      }

      mission.timelineLogs.push({
        message: `Operation aborted by Command. Deployed operatives recalled to standby.`,
        author: authorName,
        createdAt: new Date(),
      });
    } else if (targetHeroId && progress !== undefined && mission.status !== 'completed') {
      // Individual Hero skill-contribution progress update
      await syncMissionContributions(mission);

      const entry = mission.heroContributions.find(
        (c) => c.heroId?.toString() === targetHeroId.toString()
      );

      if (!entry) {
        return res.status(403).json({
          success: false,
          message: 'This hero is not currently assigned to this mission.',
        });
      }

      const nextHeroProgress = Math.min(100, Math.max(0, Number(progress)));
      entry.progress = nextHeroProgress;
      entry.lastUpdatedAt = new Date();

      mission.progress = computeCombinedMissionProgress(mission.heroContributions);
      if (mission.status === 'planned' && nextHeroProgress > 0) {
        mission.status = 'active';
      }

      const allComplete = areAllContributionsComplete(
        mission.heroContributions,
        mission.requiredTeamSize || 1
      );

      if (!(logMessage && logMessage.trim())) {
        mission.timelineLogs.push({
          message: `${entry.codename} synced ${entry.skillFocus} to ${nextHeroProgress}% (Combined Mission: ${mission.progress}%).`,
          author: authorName,
          createdAt: new Date(),
        });
      }

      if (allComplete) {
        await finalizeMissionCompletion(mission, authorName);
      }
    } else {
      const isCompleting =
        status === 'completed' || (progress !== undefined && Number(progress) === 100);

      if (isCompleting && mission.status !== 'completed') {
        const isPartialOverride =
          (mission.assignedHeroes?.length || 0) < (mission.requiredTeamSize || 1);
        await finalizeMissionCompletion(mission, authorName, isPartialOverride);
      } else {
        if (status) mission.status = status;
        if (progress !== undefined) {
          const nextProgress = Math.min(100, Math.max(0, Number(progress)));
          const changed = nextProgress !== mission.progress;
          mission.progress = nextProgress;
          if (changed && !(logMessage && logMessage.trim())) {
            mission.timelineLogs.push({
              message: `Operational progress updated to ${nextProgress}%.`,
              author: authorName,
              createdAt: new Date(),
            });
          }
        }
      }
    }

    if (logMessage && logMessage.trim()) {
      mission.timelineLogs.push({
        message: logMessage.trim(),
        author: authorName,
        createdAt: new Date(),
      });
    }

    await mission.save();
    const updated = await Mission.findById(mission._id).populate(
      'assignedHeroes',
      'codename realName powerLevel availabilityStatus divisionRole skills'
    );
    res.json({ success: true, message: 'Mission status updated', data: updated });
  } catch (error) {
    next(error);
  }
}

export async function reopenFailedMission(req, res, next) {
  try {
    const { extendHours = 4 } = req.body || {};
    const hours = Math.min(48, Math.max(1, Number(extendHours) || 4));
    const mission = await Mission.findById(req.params.id);

    if (!mission) {
      return res.status(404).json({ success: false, message: 'Mission not found' });
    }

    if (mission.status !== 'failed') {
      return res.status(400).json({
        success: false,
        message: 'Only failed missions can be reopened for late recovery.',
      });
    }

    mission.originalEndTime = mission.originalEndTime || mission.endTime;
    mission.isLateRecovery = true;
    mission.endTime = new Date(Date.now() + hours * 60 * 60 * 1000);

    // Keep heroes who already finished 100%, re-engage available incomplete heroes, or release busy/unavailable ones
    const keptHeroIds = [];
    const contribs = mission.heroContributions || [];

    for (const hId of mission.assignedHeroes || []) {
      const idStr = hId.toString();
      const contrib = contribs.find((c) => (c.heroId?._id || c.heroId)?.toString() === idStr);
      const finishedPart = contrib && Number(contrib.progress) >= 100;

      if (finishedPart) {
        keptHeroIds.push(hId);
        continue;
      }

      const hero = await Hero.findById(hId);
      if (hero && hero.availabilityStatus === 'available') {
        keptHeroIds.push(hId);
        hero.availabilityStatus = 'on_mission';
        await hero.save();

        await Assignment.findOneAndUpdate(
          { heroId: hero._id, missionId: mission._id },
          { $set: { status: 'active' } },
          { upsert: true }
        );
      }
    }

    mission.assignedHeroes = keptHeroIds;
    mission.heroContributions = (mission.heroContributions || []).filter((c) =>
      keptHeroIds.some((id) => id.toString() === (c.heroId?._id || c.heroId)?.toString())
    );
    mission.status = keptHeroIds.length > 0 ? 'active' : 'planned';

    await syncMissionContributions(mission);

    mission.timelineLogs.push({
      message: `[Late Recovery] Reopened by ${req.user?.username || 'Commander'} (+${hours}h extended). Original deadline missed; completion will be marked RESOLVED (LATE).`,
      author: req.user?.name || req.user?.username || 'Commander',
      createdAt: new Date(),
    });

    await mission.save();
    const updated = await Mission.findById(mission._id).populate(
      'assignedHeroes',
      'codename realName powerLevel availabilityStatus divisionRole skills'
    );

    res.json({
      success: true,
      message: `Mission reopened for +${hours}h late recovery`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteMission(req, res, next) {
  try {
    const mission = await Mission.findById(req.params.id);
    if (!mission) {
      return res.status(404).json({ success: false, message: 'Mission not found' });
    }

    if (mission.status === 'active') {
      return res.status(400).json({ success: false, message: 'Cannot delete an active ongoing mission. Abort or complete it first.' });
    }

    await Assignment.deleteMany({ missionId: req.params.id });
    await Mission.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Mission archived/removed' });
  } catch (error) {
    next(error);
  }
}

export async function seedMissions(req, res, next) {
  try {
    for (const item of DEFAULT_MISSIONS) {
      await Mission.findOneAndUpdate(
        { codename: item.codename },
        { $setOnInsert: item },
        { upsert: true, new: true }
      );
    }
    const all = await Mission.find().populate('assignedHeroes');
    res.json({ success: true, message: 'Default missions initialized', count: all.length, data: all });
  } catch (error) {
    next(error);
  }
}
