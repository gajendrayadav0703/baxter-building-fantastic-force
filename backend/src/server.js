import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { seedHeroes } from './controllers/heroController.js';
import { seedUsers } from './controllers/authController.js';
import { syncExpiredHeroRecoveries } from './services/conflictService.js';
import { syncExpiredMissions } from './services/missionExpiryService.js';

async function startServer() {
  await connectDB(env.MONGO_URI);

  try {
    const fakeReq = {};
    const fakeRes = { json: () => {}, status: () => ({ json: () => {} }) };
    const fakeNext = () => {};
    await seedHeroes(fakeReq, fakeRes, fakeNext);
    await seedUsers(fakeReq, fakeRes, fakeNext);
    console.log('Nexus core heroes and accounts verified/seeded.');
  } catch (seedErr) {
    console.warn('Auto-seed notice:', seedErr.message);
  }

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`Baxter Nexus API listening on http://localhost:${env.PORT}`);
  });

  // Periodically check expired mission deadlines & reconcile hero availability statuses
  syncExpiredMissions()
    .then(() => syncExpiredHeroRecoveries())
    .catch((err) => console.warn('Expiry sync error:', err.message));
  const expiryTimer = setInterval(() => {
    syncExpiredMissions()
      .then(() => syncExpiredHeroRecoveries())
      .catch((err) => console.warn('Expiry sync error:', err.message));
  }, 60 * 1000);
  expiryTimer.unref();
}

startServer().catch((err) => {
  console.error('Failed to start backend server:', err.message);
  process.exit(1);
});
