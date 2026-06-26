import { contractorService } from '../services/contractorService.js';
import { prisma } from '../config/prisma.js';
import { logger } from '../utils/logger.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Marks badges past their expiry date as EXPIRED (employees + contractors). */
async function sweep() {
  try {
    const [employeeExpired, contractorExpired] = await Promise.all([
      prisma.badge.updateMany({
        where: { status: 'ACTIVE', expiryDate: { lt: new Date() } },
        data: { status: 'EXPIRED' },
      }),
      contractorService.runAutoExpiry(),
    ]);
    const total = employeeExpired.count + contractorExpired;
    if (total > 0) logger.info(`Auto-expiry: ${total} badge(s) marked EXPIRED`);
  } catch (err) {
    logger.warn(`Auto-expiry sweep failed: ${String(err)}`);
  }
}

/** Starts a lightweight daily sweep (runs once on boot, then every 24h). */
export function startAutoExpiryJob() {
  void sweep();
  const timer = setInterval(() => void sweep(), DAY_MS);
  timer.unref();
  return timer;
}
