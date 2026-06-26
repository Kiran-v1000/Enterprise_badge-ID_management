import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { ListContractorQuery } from '../validations/contractorValidation.js';

const badgeInclude = {
  badges: { where: { deletedAt: null }, orderBy: { createdAt: 'desc' as const } },
} satisfies Prisma.ContractorInclude;

export const contractorRepository = {
  async list(query: ListContractorQuery) {
    const { page, pageSize, search, status } = query;
    const now = new Date();
    const soon = new Date(now.getTime() + 30 * 86_400_000);

    const statusWhere: Prisma.ContractorWhereInput =
      status === 'expired'
        ? { contractEnd: { lt: now } }
        : status === 'expiring'
          ? { contractEnd: { gte: now, lte: soon } }
          : status === 'active'
            ? { contractEnd: { gt: now }, isActive: true }
            : {};

    const where: Prisma.ContractorWhereInput = {
      deletedAt: null,
      ...statusWhere,
      ...(search
        ? {
            OR: [
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
              { vendorName: { contains: search, mode: 'insensitive' } },
              { contractorCode: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.contractor.findMany({
        where,
        include: badgeInclude,
        orderBy: { contractEnd: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.contractor.count({ where }),
    ]);
    return { items, total };
  },

  findById(id: string) {
    return prisma.contractor.findFirst({ where: { id, deletedAt: null }, include: badgeInclude });
  },

  create(data: Prisma.ContractorCreateInput) {
    return prisma.contractor.create({ data, include: badgeInclude });
  },

  update(id: string, data: Prisma.ContractorUpdateInput) {
    return prisma.contractor.update({ where: { id }, data, include: badgeInclude });
  },

  softDelete(id: string) {
    return prisma.contractor.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } });
  },

  /** Deactivate badges whose contractor's contract has ended (auto-expiry sweep). */
  expireOverdueBadges() {
    return prisma.$transaction(async (tx) => {
      const overdue = await tx.contractor.findMany({
        where: { deletedAt: null, contractEnd: { lt: new Date() } },
        select: { id: true },
      });
      if (overdue.length === 0) return 0;
      const ids = overdue.map((c) => c.id);
      const res = await tx.badge.updateMany({
        where: { contractorId: { in: ids }, status: 'ACTIVE' },
        data: { status: 'EXPIRED' },
      });
      return res.count;
    });
  },
};
