import { z } from 'zod';

export const employmentTypeEnum = z.enum([
  'FULL_TIME',
  'PART_TIME',
  'CONTRACTOR',
  'INTERN',
  'CONSULTANT',
]);

export const createEmployeeSchema = z.object({
  employeeCode: z.string().min(2).max(40),
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  email: z.string().email(),
  phone: z.string().max(40).optional(),
  jobTitle: z.string().max(120).optional(),
  employmentType: employmentTypeEnum.default('FULL_TIME'),
  departmentId: z.string().cuid().optional(),
  companyId: z.string().cuid().optional(),
  photoUrl: z.string().url().optional(),
});

export const updateEmployeeSchema = createEmployeeSchema.partial().omit({ employeeCode: true });

export const listEmployeeQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  departmentId: z.string().cuid().optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const idParamSchema = z.object({ id: z.string().cuid() });

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
export type ListEmployeeQuery = z.infer<typeof listEmployeeQuerySchema>;
