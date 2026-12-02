import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import {
  getSignalHubFeed,
  getThreatIntelligenceAnalytics,
  getVanguardLeaderboard,
} from '../services/analyticsService.js';

export const dashboardRoutes = Router();

dashboardRoutes.get('/analytics', requireAuth, requireRole('commander', 'operator'), async (req, res, next) => {
  try {
    const data = await getThreatIntelligenceAnalytics();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

dashboardRoutes.get('/leaderboard', requireAuth, async (req, res, next) => {
  try {
    const data = await getVanguardLeaderboard();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

dashboardRoutes.get('/signals', requireAuth, requireRole('commander', 'operator'), async (req, res, next) => {
  try {
    const data = await getSignalHubFeed();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});
