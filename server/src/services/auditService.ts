import { prisma } from '../config/prisma.js';
import { logger } from '../utils/logger.js';

interface AuditInput {
  actorId?: string;
  action: string;
  entity: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}

/** Fire-and-forget audit writer — never blocks or fails the request flow. */
export async function recordAudit(input: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId,
        metadata: input.metadata as object,
        ipAddress: input.ipAddress,
      },
    });
  } catch (err) {
    logger.warn(`Audit write failed for ${input.action}: ${String(err)}`);
  }
}
