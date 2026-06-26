import type { Request, Response } from 'express';
import { contractorService } from '../services/contractorService.js';
import { asyncHandler } from '../middlewares/errorMiddleware.js';
import { created, ok, paginated } from '../utils/responseHandler.js';
import { recordAudit } from '../services/auditService.js';

export const contractorController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const { items, meta } = await contractorService.list(req.query as never);
    return paginated(res, items, meta);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await contractorService.getById(req.params.id));
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const contractor = await contractorService.create(req.body);
    await recordAudit({ actorId: req.user?.sub, action: 'contractor.create', entity: 'Contractor', entityId: contractor.id, ipAddress: req.ip });
    return created(res, contractor, 'Contractor created');
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const contractor = await contractorService.update(req.params.id, req.body);
    await recordAudit({ actorId: req.user?.sub, action: 'contractor.update', entity: 'Contractor', entityId: contractor.id, ipAddress: req.ip });
    return ok(res, contractor, 'Contractor updated');
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const result = await contractorService.remove(req.params.id);
    await recordAudit({ actorId: req.user?.sub, action: 'contractor.delete', entity: 'Contractor', entityId: req.params.id, ipAddress: req.ip });
    return ok(res, result, 'Contractor deactivated');
  }),

  issueBadge: asyncHandler(async (req: Request, res: Response) => {
    const badge = await contractorService.issueTemporaryBadge(req.params.id, req.user?.sub);
    await recordAudit({ actorId: req.user?.sub, action: 'contractor.issueBadge', entity: 'Badge', entityId: badge.id, ipAddress: req.ip });
    return created(res, badge, 'Temporary badge issued');
  }),
};
