import { z } from 'zod';

export const createContractorSchema = z
  .object({
    contractorCode: z.string().min(2).max(40),
    firstName: z.string().min(1).max(80),
    lastName: z.string().min(1).max(80),
    email: z.string().email().optional(),
    phone: z.string().max(40).optional(),
    vendorName: z.string().min(1).max(120),
    contractStart: z.string().datetime(),
    contractEnd: z.string().datetime(),
  })
  .refine((d) => new Date(d.contractEnd) > new Date(d.contractStart), {
    message: 'contractEnd must be after contractStart',
    path: ['contractEnd'],
  });

export const updateContractorSchema = z.object({
  firstName: z.string().min(1).max(80).optional(),
  lastName: z.string().min(1).max(80).optional(),
  email: z.string().email().optional(),
  phone: z.string().max(40).optional(),
  vendorName: z.string().min(1).max(120).optional(),
  contractStart: z.string().datetime().optional(),
  contractEnd: z.string().datetime().optional(),
  isActive: z.boolean().optional(),
});

export const listContractorQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  status: z.enum(['active', 'expiring', 'expired']).optional(),
});

export const idParamSchema = z.object({ id: z.string().cuid() });

export type CreateContractorInput = z.infer<typeof createContractorSchema>;
export type UpdateContractorInput = z.infer<typeof updateContractorSchema>;
export type ListContractorQuery = z.infer<typeof listContractorQuerySchema>;
