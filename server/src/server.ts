import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { logger } from './utils/logger.js';
import { startAutoExpiryJob } from './jobs/autoExpiryJob.js';

async function bootstrap() {
  const app = createApp();

  // Fail fast if the database is unreachable.
  try {
    await prisma.$connect();
    logger.info('Database connection established');
  } catch (err) {
    logger.error(`Failed to connect to database: ${String(err)}`);
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    logger.info(`EBIMS API listening on http://localhost:${env.port}${env.apiPrefix}`);
  });

  startAutoExpiryJob();

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received — shutting down gracefully`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  logger.error(`Fatal bootstrap error: ${String(err)}`);
  process.exit(1);
});
