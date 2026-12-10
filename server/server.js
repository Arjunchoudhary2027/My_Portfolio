import mongoose from 'mongoose';
import { env, assertEnv } from './config/env.js';
import { connectDB } from './config/db.js';
import app from './app.js';

assertEnv();
await connectDB();

const server = app.listen(env.port, () => console.log(`API running on port ${env.port} (${env.isProd ? 'production' : 'development'})`));

const shutdown = async (signal) => {
  console.log(`${signal} received, shutting down`);
  server.close(async () => {
    await mongoose.connection.close();
    process.exit(0);
  });
};
['SIGINT', 'SIGTERM'].forEach((s) => process.on(s, () => shutdown(s)));
process.on('unhandledRejection', (err) => console.error('Unhandled rejection:', err));
