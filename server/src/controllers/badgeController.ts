import type { Request, Response } from 'express';
import { badgeService } from '../services/badgeService.js';
import { asyncHandler } from '../middlewares/errorMiddleware.js';
import { created, ok, paginated } from '../utils/responseHandler.js';
import { recordAudit } from '../services/auditService.js';

export const badgeController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const { items, meta } = await badgeService.list(req.query as never);
    return paginated(res, items, meta);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const badge = await badgeService.getById(req.params.id);
    return ok(res, badge);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const badge = await badgeService.create(req.body, req.user?.sub);
    await recordAudit({ actorId: req.user?.sub, action: 'badge.create', entity: 'Badge', entityId: badge.id, ipAddress: req.ip });
    return created(res, badge, 'Badge issued');
  }),

  changeStatus: asyncHandler(async (req: Request, res: Response) => {
    const badge = await badgeService.changeStatus(req.params.id, req.body.status, req.user?.sub, req.body.notes);
    await recordAudit({ actorId: req.user?.sub, action: 'badge.status', entity: 'Badge', entityId: badge.id, metadata: { status: req.body.status }, ipAddress: req.ip });
    return ok(res, badge, 'Badge status updated');
  }),

  reissue: asyncHandler(async (req: Request, res: Response) => {
    const badge = await badgeService.reissue(req.params.id, req.user?.sub);
    await recordAudit({ actorId: req.user?.sub, action: 'badge.reissue', entity: 'Badge', entityId: badge.id, ipAddress: req.ip });
    return created(res, badge, 'Badge reissued');
  }),

  artifacts: asyncHandler(async (req: Request, res: Response) => {
    const data = await badgeService.getArtifacts(req.params.id);
    return ok(res, data);
  }),

  pdf: asyncHandler(async (req: Request, res: Response) => {
    const { buffer, filename } = await badgeService.getPdf(req.params.id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    return res.send(buffer);
  }),

  verify: asyncHandler(async (req: Request, res: Response) => {
    const result = await badgeService.verify(req.body.payload);
    await recordAudit({ actorId: req.user?.sub, action: 'badge.verify', entity: 'Badge', metadata: { valid: result.valid }, ipAddress: req.ip });
    return ok(res, result, result.valid ? 'Valid badge' : 'Invalid badge');
  }),
};
