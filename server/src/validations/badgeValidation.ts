import { z } from 'zod';

export const badgeTypeEnum = z.enum(['EMPLOYEE', 'CONTRACTOR', 'VISITOR', 'TEMPORARY']);
export const badgeStatusEnum = z.enum([
  'ACTIVE',
  'EXPIRED',
  'LOST',
  'STOLEN',
  'DEACTIVATED',
  'PENDING',
  'REVOKED',
]);

export const createBadgeSchema = z.object({
  employeeId: z.string().cuid(),
  type: badgeTypeEnum.default('EMPLOYEE'),
  templateId: z.string().cuid().optional(),
  // ISO date string; defaults to +1 year if omitted (handled in service)
  expiryDate: z.string().datetime().optional(),
});

export const listBadgeQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  status: badgeStatusEnum.optional(),
  type: badgeTypeEnum.optional(),
});

export const changeStatusSchema = z.object({
  status: badgeStatusEnum,
  notes: z.string().max(500).optional(),
});

export const verifyBadgeSchema = z.object({
  payload: z.string().min(8),
});

export const idParamSchema = z.object({ id: z.string().cuid() });

export type CreateBadgeInput = z.infer<typeof createBadgeSchema>;
export type ListBadgeQuery = z.infer<typeof listBadgeQuerySchema>;
export type ChangeStatusInput = z.infer<typeof changeStatusSchema>;
