import { BadgeStatus, BadgeType } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { badgeRepository } from '../repositories/badgeRepository.js';

function startOfDay(d = new Date()): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export const dashboardService = {
  async kpis() {
    const todayStart = startOfDay();
    const [statusGroups, typeGroups, contractors, visitorsToday, pendingRequests, accessDenied] =
      await Promise.all([
        badgeRepository.countByStatus(),
        badgeRepository.countByType(),
        prisma.contractor.count({ where: { deletedAt: null, isActive: true } }),
        prisma.visitor.count({ where: { checkedInAt: { gte: todayStart } } }),
        prisma.badgeRequest.count({
          where: { status: { in: ['PENDING_MANAGER', 'PENDING_SECURITY', 'PENDING_HR'] } },
        }),
        prisma.accessLog.count({ where: { result: 'DENIED', scannedAt: { gte: todayStart } } }),
      ]);

    const byStatus = Object.fromEntries(statusGroups.map((g) => [g.status, g._count._all]));
    const byType = Object.fromEntries(typeGroups.map((g) => [g.type, g._count._all]));

    return {
      activeBadges: byStatus[BadgeStatus.ACTIVE] ?? 0,
      expiredBadges: byStatus[BadgeStatus.EXPIRED] ?? 0,
      lostBadges: (byStatus[BadgeStatus.LOST] ?? 0) + (byStatus[BadgeStatus.STOLEN] ?? 0),
      contractors,
      visitorsToday,
      badgeRequests: pendingRequests,
      pendingApprovals: pendingRequests,
      accessViolations: accessDenied,
      employeeBadges: byType[BadgeType.EMPLOYEE] ?? 0,
    };
  },

  async badgeStatusDistribution() {
    const groups = await badgeRepository.countByStatus();
    return groups.map((g) => ({ name: g.status, value: g._count._all }));
  },

  async badgeTypeDistribution() {
    const groups = await badgeRepository.countByType();
    return groups.map((g) => ({ name: g.type, value: g._count._all }));
  },

  /** Monthly badge issuance for the trailing 12 months. */
  async issuanceTrend() {
    const since = new Date();
    since.setMonth(since.getMonth() - 11);
    since.setDate(1);
    since.setHours(0, 0, 0, 0);

    const badges = await prisma.badge.findMany({
      where: { issueDate: { gte: since }, deletedAt: null },
      select: { issueDate: true },
    });

    const buckets = new Map<string, number>();
    for (let i = 0; i < 12; i++) {
      const d = new Date(since);
      d.setMonth(since.getMonth() + i);
      buckets.set(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, 0);
    }
    for (const b of badges) {
      const key = `${b.issueDate.getFullYear()}-${String(b.issueDate.getMonth() + 1).padStart(2, '0')}`;
      if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
    return [...buckets.entries()].map(([month, count]) => ({ month, count }));
  },

  async departmentAnalytics() {
    const departments = await prisma.department.findMany({
      select: {
        name: true,
        _count: { select: { employees: { where: { deletedAt: null } } } },
      },
    });
    return departments.map((d) => ({ name: d.name, employees: d._count.employees }));
  },
};
