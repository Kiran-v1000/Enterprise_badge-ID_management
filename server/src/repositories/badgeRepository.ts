import { Prisma, type BadgeStatus } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { ListBadgeQuery } from '../validations/badgeValidation.js';

const holderInclude = {
  employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true, jobTitle: true, photoUrl: true, department: { select: { name: true } } } },
  contractor: { select: { id: true, firstName: true, lastName: true, vendorName: true } },
  visitor: { select: { id: true, firstName: true, lastName: true, company: true } },
  template: { select: { id: true, name: true } },
} satisfies Prisma.BadgeInclude;

export const badgeRepository = {
  async list(query: ListBadgeQuery) {
    const { page, pageSize, search, status, type } = query;
    const where: Prisma.BadgeWhereInput = {
      deletedAt: null,
      ...(status ? { status } : {}),
      ...(type ? { type } : {}),
      ...(search
        ? {
            OR: [
              { badgeNumber: { contains: search, mode: 'insensitive' } },
              { employee: { firstName: { contains: search, mode: 'insensitive' } } },
              { employee: { lastName: { contains: search, mode: 'insensitive' } } },
              { employee: { employeeCode: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.badge.findMany({
        where,
        include: holderInclude,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.badge.count({ where }),
    ]);
    return { items, total };
  },

  findById(id: string) {
    return prisma.badge.findFirst({
      where: { id, deletedAt: null },
      include: { ...holderInclude, history: { orderBy: { createdAt: 'desc' } } },
    });
  },

  findByQrPayload(payload: string) {
    return prisma.badge.findFirst({
      where: { qrPayload: payload, deletedAt: null },
      include: holderInclude,
    });
  },

  create(data: Prisma.BadgeCreateInput) {
    return prisma.badge.create({ data, include: holderInclude });
  },

  /** Status change + history row written atomically. */
  changeStatus(id: string, from: BadgeStatus, to: BadgeStatus, action: string, actorId?: string, notes?: string) {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.badge.update({
        where: { id },
        data: { status: to },
        include: holderInclude,
      });
      await tx.badgeHistory.create({
        data: { badgeId: id, action, fromStatus: from, toStatus: to, actorId, notes },
      });
      return updated;
    });
  },

  addHistory(badgeId: string, action: string, actorId?: string, notes?: string) {
    return prisma.badgeHistory.create({ data: { badgeId, action, actorId, notes } });
  },

  countByStatus() {
    return prisma.badge.groupBy({
      by: ['status'],
      where: { deletedAt: null },
      _count: { _all: true },
    });
  },

  countByType() {
    return prisma.badge.groupBy({
      by: ['type'],
      where: { deletedAt: null },
      _count: { _all: true },
    });
  },
};
