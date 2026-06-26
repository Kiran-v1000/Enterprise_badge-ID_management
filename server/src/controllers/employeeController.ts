import type { Request, Response } from 'express';
import { employeeService } from '../services/employeeService.js';
import { asyncHandler } from '../middlewares/errorMiddleware.js';
import { created, ok, paginated } from '../utils/responseHandler.js';
import { recordAudit } from '../services/auditService.js';

export const employeeController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const { items, meta } = await employeeService.list(req.query as never);
    return paginated(res, items, meta);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const employee = await employeeService.getById(req.params.id);
    return ok(res, employee);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const employee = await employeeService.create(req.body);
    await recordAudit({ actorId: req.user?.sub, action: 'employee.create', entity: 'Employee', entityId: employee.id, ipAddress: req.ip });
    return created(res, employee, 'Employee created');
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const employee = await employeeService.update(req.params.id, req.body);
    await recordAudit({ actorId: req.user?.sub, action: 'employee.update', entity: 'Employee', entityId: employee.id, ipAddress: req.ip });
    return ok(res, employee, 'Employee updated');
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const result = await employeeService.remove(req.params.id);
    await recordAudit({ actorId: req.user?.sub, action: 'employee.delete', entity: 'Employee', entityId: req.params.id, ipAddress: req.ip });
    return ok(res, result, 'Employee deactivated');
  }),
};
