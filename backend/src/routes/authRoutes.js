import { Router } from 'express';
import { demoLogin, getMe, login, logout, register, seedUsers } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/demo-login', demoLogin);
router.get('/seed-users', seedUsers);
router.post('/seed-users', seedUsers);
router.get('/me', requireAuth, getMe);
router.post('/logout', logout);

export default router;
