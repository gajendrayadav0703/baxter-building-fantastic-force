import { Router } from 'express';
import {
  addUnavailabilityWindow,
  createHero,
  deleteHero,
  getHeroById,
  getHeroes,
  seedHeroes,
  updateHero,
} from '../controllers/heroController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

export const heroRoutes = Router();

// Public / Operator accessible routes (with auth)
heroRoutes.get('/', requireAuth, getHeroes);
heroRoutes.get('/seed', requireAuth, seedHeroes);
heroRoutes.get('/:id', requireAuth, getHeroById);

// Protected routes (Commander only for creating/deleting/status & rest management)
heroRoutes.post('/', requireAuth, requireRole('commander'), createHero);
heroRoutes.patch('/:id', requireAuth, requireRole('commander'), updateHero);
heroRoutes.post('/:id/unavailability', requireAuth, requireRole('commander'), addUnavailabilityWindow);
heroRoutes.delete('/:id', requireAuth, requireRole('commander'), deleteHero);
