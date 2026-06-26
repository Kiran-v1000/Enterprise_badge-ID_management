import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { CreateEmployeeInput, ListEmployeeQuery } from '../validations/employeeValidation.js';

const baseInclude = {
  department: { select: { id: true, name: true, code: true } },
  company: { select: { id: true, name: true } },
} satisfies Prisma.EmployeeInclude;

export const employeeRepository = {
  async list(query: ListEmployeeQuery) {
    const { page, pageSize, search, departmentId, isActive } = query;
    const where: Prisma.EmployeeWhereInput = {
      deletedAt: null,
      ...(departmentId ? { departmentId } : {}),
      ...(isActive !== undefined ? { isActive } : {}),
      ...(search
        ? {
            OR: [
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { employeeCode: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        include: baseInclude,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.employee.count({ where }),
    ]);

    return { items, total };
  },

  findById(id: string) {
    return prisma.employee.findFirst({
      where: { id, deletedAt: null },
      include: {
        ...baseInclude,
        badges: { where: { deletedAt: null }, orderBy: { createdAt: 'desc' } },
      },
    });
  },

  create(data: CreateEmployeeInput) {
    return prisma.employee.create({ data, include: baseInclude });
  },

  update(id: string, data: Prisma.EmployeeUpdateInput) {
    return prisma.employee.update({ where: { id }, data, include: baseInclude });
  },

  softDelete(id: string) {
    return prisma.employee.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  },
};
