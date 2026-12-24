import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { ensureDefaultAccounts } from './services/accountingService.js';

const startServer = async () => {
  await connectDB();
  await ensureDefaultAccounts();

  const server = app.listen(env.port, "0.0.0.0", () => {
    console.log(`TGS backend running in ${env.nodeEnv} mode on port ${env.port}`);
  });

  process.on('uncaughtException', (err) => {
    if (err.code === 'EPIPE') {
      console.error(`EPIPE error (ignored): ${err.message}`);
      return;
    }
    console.error(`Uncaught Exception: ${err.message}`);
    server.close(() => process.exit(1));
  });

  process.on('unhandledRejection', (err) => {
    if (err && err.code === 'EPIPE') {
      console.error(`EPIPE rejection (ignored): ${err.message}`);
      return;
    }
    console.error(`Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1));
  });
};

startServer();
