import type { Request, Response } from 'express';
import { dashboardService } from '../services/dashboardService.js';
import { asyncHandler } from '../middlewares/errorMiddleware.js';
import { ok } from '../utils/responseHandler.js';

export const dashboardController = {
  summary: asyncHandler(async (_req: Request, res: Response) => {
    const [kpis, statusDistribution, typeDistribution, issuanceTrend, departments] =
      await Promise.all([
        dashboardService.kpis(),
        dashboardService.badgeStatusDistribution(),
        dashboardService.badgeTypeDistribution(),
        dashboardService.issuanceTrend(),
        dashboardService.departmentAnalytics(),
      ]);
    return ok(res, { kpis, statusDistribution, typeDistribution, issuanceTrend, departments });
  }),
};
