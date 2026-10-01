import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { startOrderReservationCleanup } from './services/inventoryReservationService.js';
import { ensureDefaultAccounts } from './services/accountingService.js';

const startServer = async () => {
  await connectDB();
  await ensureDefaultAccounts();
  startOrderReservationCleanup();

  const server = app.listen(env.port, "0.0.0.0", () => {
    console.log(`TGS backend running in ${env.nodeEnv} mode on port ${env.port}`);
  });

  process.on('unhandledRejection', (err) => {
    console.error(`Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1));
  });
};

startServer();
