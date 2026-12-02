import { Assignment } from '../models/Assignment.js';
import { Hero } from '../models/Hero.js';
import { Mission } from '../models/Mission.js';
import { detectHeroConflicts } from '../services/conflictService.js';
import { syncMissionContributions } from '../services/contributionService.js';
import {
  getBestFitRecommendations,
  previewBestFitRecommendations,
} from '../services/recommendService.js';

export async function checkAssignmentConflict(req, res, next) {
  try {
    const { heroId, missionId } = req.body;
    if (!heroId || !missionId) {
      return res.status(400).json({ success: false, message: 'heroId and missionId are required' });
    }

    const result = await detectHeroConflicts(heroId, missionId);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function assignHeroToMission(req, res, next) {
  try {
    const { heroId, missionId, roleInMission } = req.body;
    if (!heroId || !missionId) {
      return res.status(400).json({ success: false, message: 'heroId and missionId are required' });
    }

    // 1. Run strict conflict detection engine
    const conflictResult = await detectHeroConflicts(heroId, missionId);
    if (conflictResult.hasConflict) {
      return res.status(409).json({
        success: false,
        message: conflictResult.reasons[0] || 'Deployment blocked due to operational conflicts',
        errors: conflictResult.reasons,
        conflictingMissions: conflictResult.conflictingMissions,
      });
    }

    // 2. Create Assignment record
    const assignment = await Assignment.create({
      heroId,
      missionId,
      roleInMission: roleInMission || 'Tactical Vanguard',
      assignedBy: req.user?._id,
      status: 'active',
    });

    const hero = await Hero.findById(heroId).select('codename');
    const mission = await Mission.findById(missionId);

    if (mission) {
      const alreadyLinked = mission.assignedHeroes.some((h) => h.toString() === heroId.toString());
      if (!alreadyLinked) {
        mission.assignedHeroes.push(heroId);
      }
      if (mission.status === 'planned') {
        mission.status = 'active';
      }

      await syncMissionContributions(mission, { resetUnseededToZero: true });
      const contrib = mission.heroContributions.find(
        (c) => c.heroId?.toString() === heroId.toString()
      );

      mission.timelineLogs.push({
        message: `${hero?.codename || 'Hero'} deployed (${contrib?.skillFocus || roleInMission || 'Tactical Vanguard'} · ${contrib?.weightShare ?? 100}% mission share).`,
        author: req.user?.username || 'Commander',
        createdAt: new Date(),
      });

      await mission.save();
    }

    // 4. Update hero status to 'on_mission'
    await Hero.findByIdAndUpdate(heroId, {
      availabilityStatus: 'on_mission',
    });

    const populated = await Assignment.findById(assignment._id)
      .populate('heroId', 'codename realName powerLevel divisionRole')
      .populate('missionId', 'title codename threatLevel priority status progress');

    res.status(201).json({
      success: true,
      message: 'Hero successfully deployed to mission',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
}

export async function releaseHeroFromMission(req, res, next) {
  try {
    const { heroId, missionId } = req.body;
    if (!heroId || !missionId) {
      return res.status(400).json({ success: false, message: 'heroId and missionId are required' });
    }

    // Mark assignment released
    await Assignment.updateMany(
      { heroId, missionId, status: 'active' },
      { $set: { status: 'released' } }
    );

    const hero = await Hero.findById(heroId).select('codename');
    const mission = await Mission.findById(missionId);

    if (mission) {
      mission.assignedHeroes = mission.assignedHeroes.filter(
        (h) => h.toString() !== heroId.toString()
      );
      mission.heroContributions = (mission.heroContributions || []).filter(
        (c) => c.heroId?.toString() !== heroId.toString()
      );
      await syncMissionContributions(mission);
      mission.timelineLogs.push({
        message: `${hero?.codename || 'Hero'} recalled from operation.`,
        author: req.user?.username || 'Commander',
        createdAt: new Date(),
      });
      await mission.save();
    }

    // Check if hero has other active assignments
    const remainingActive = await Assignment.countDocuments({ heroId, status: 'active' });
    if (remainingActive === 0) {
      await Hero.findByIdAndUpdate(heroId, { availabilityStatus: 'available' });
    }

    res.json({ success: true, message: 'Hero safely recalled from mission' });
  } catch (error) {
    next(error);
  }
}

export async function getMissionRecommendations(req, res, next) {
  try {
    const { missionId } = req.params;
    const recommendations = await getBestFitRecommendations(missionId);
    res.json({ success: true, data: recommendations });
  } catch (error) {
    next(error);
  }
}

export async function previewMissionRecommendations(req, res, next) {
  try {
    const recommendations = await previewBestFitRecommendations(req.body || {});
    res.json({ success: true, data: recommendations });
  } catch (error) {
    next(error);
  }
}
