import { Router } from 'express';
import {
  assignHeroToMission,
  checkAssignmentConflict,
  getMissionRecommendations,
  previewMissionRecommendations,
  releaseHeroFromMission,
} from '../controllers/assignmentController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

export const assignmentRoutes = Router();

assignmentRoutes.post('/check', requireAuth, requireRole('commander', 'operator'), checkAssignmentConflict);
assignmentRoutes.post('/', requireAuth, requireRole('commander'), assignHeroToMission);
assignmentRoutes.post('/release', requireAuth, requireRole('commander'), releaseHeroFromMission);
assignmentRoutes.post('/recommend-preview', requireAuth, requireRole('commander'), previewMissionRecommendations);
assignmentRoutes.get('/recommendations/:missionId', requireAuth, requireRole('commander', 'operator'), getMissionRecommendations);
