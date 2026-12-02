import { Router } from 'express';
import {
  createMission,
  deleteMission,
  getHeroMissions,
  getMissionById,
  getMissions,
  reopenFailedMission,
  seedMissions,
  updateMissionTracking,
} from '../controllers/missionController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

export const missionRoutes = Router();

missionRoutes.get('/', requireAuth, getMissions);
missionRoutes.get('/seed', requireAuth, seedMissions);
missionRoutes.get('/hero/:heroId', requireAuth, getHeroMissions);
missionRoutes.get('/:id', requireAuth, getMissionById);

missionRoutes.post('/', requireAuth, requireRole('commander'), createMission);
missionRoutes.post('/:id/reopen', requireAuth, requireRole('commander'), reopenFailedMission);
missionRoutes.patch('/:id/tracking', requireAuth, updateMissionTracking);
missionRoutes.delete('/:id', requireAuth, requireRole('commander'), deleteMission);
