import { BadgeStatus, BadgeType } from '@prisma/client';
import { badgeRepository } from '../repositories/badgeRepository.js';
import { employeeRepository } from '../repositories/employeeRepository.js';
import { ApiError } from '../utils/ApiError.js';
import { signBadgePayload, verifyBadgePayload } from '../utils/jwt.js';
import { generateQrDataUrl, generateBarcodeDataUrl } from './qrService.js';
import { renderBadgePdf } from './pdfService.js';
import type { CreateBadgeInput, ListBadgeQuery } from '../validations/badgeValidation.js';

function nextBadgeNumber(type: BadgeType): string {
  const prefix = { EMPLOYEE: 'EMP', CONTRACTOR: 'CON', VISITOR: 'VIS', TEMPORARY: 'TMP' }[type];
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${new Date().getFullYear()}-${rand}`;
}

function oneYearOut(): Date {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d;
}

export const badgeService = {
  async list(query: ListBadgeQuery) {
    const { items, total } = await badgeRepository.list(query);
    return {
      items,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
      },
    };
  },

  async getById(id: string) {
    const badge = await badgeRepository.findById(id);
    if (!badge) throw ApiError.notFound('Badge not found');
    return badge;
  },

  async create(input: CreateBadgeInput, actorId?: string) {
    const employee = await employeeRepository.findById(input.employeeId);
    if (!employee) throw ApiError.notFound('Employee not found');

    const badgeNumber = nextBadgeNumber(input.type);
    const expiry = input.expiryDate ? new Date(input.expiryDate) : oneYearOut();
    const qrPayload = signBadgePayload({
      b: badgeNumber,
      e: employee.id,
      t: input.type,
      x: expiry.getTime(),
    });

    const badge = await badgeRepository.create({
      badgeNumber,
      type: input.type,
      status: BadgeStatus.ACTIVE,
      qrPayload,
      barcodeValue: badgeNumber,
      expiryDate: expiry,
      employee: { connect: { id: employee.id } },
      ...(input.templateId ? { template: { connect: { id: input.templateId } } } : {}),
    });

    await badgeRepository.addHistory(badge.id, 'ISSUED', actorId, 'Badge issued');
    return badge;
  },

  async changeStatus(id: string, to: BadgeStatus, actorId?: string, notes?: string) {
    const badge = await this.getById(id);
    if (badge.status === to) return badge;
    const action =
      { ACTIVE: 'ACTIVATED', DEACTIVATED: 'DEACTIVATED', LOST: 'REPORTED_LOST', STOLEN: 'REPORTED_STOLEN', REVOKED: 'REVOKED', EXPIRED: 'EXPIRED', PENDING: 'PENDING' }[to] ?? 'STATUS_CHANGED';
    return badgeRepository.changeStatus(id, badge.status, to, action, actorId, notes);
  },

  /** Issues a fresh badge number/QR for a replacement, deactivating the old one. */
  async reissue(id: string, actorId?: string) {
    const badge = await this.getById(id);
    if (!badge.employeeId) throw ApiError.badRequest('Only employee badges can be reissued here');
    await badgeRepository.changeStatus(id, badge.status, BadgeStatus.REVOKED, 'REPLACED', actorId, 'Replaced by reissue');
    const fresh = await this.create(
      { employeeId: badge.employeeId, type: badge.type, expiryDate: badge.expiryDate.toISOString() },
      actorId,
    );
    return fresh;
  },

  async getArtifacts(id: string) {
    const badge = await this.getById(id);
    const [qr, barcode] = await Promise.all([
      generateQrDataUrl(badge.qrPayload),
      generateBarcodeDataUrl(badge.badgeNumber),
    ]);
    return { badge, qr, barcode };
  },

  async getPdf(id: string): Promise<{ buffer: Buffer; filename: string }> {
    const badge = await this.getById(id);
    const holderName = badge.employee
      ? `${badge.employee.firstName} ${badge.employee.lastName}`
      : badge.contractor
        ? `${badge.contractor.firstName} ${badge.contractor.lastName}`
        : badge.visitor
          ? `${badge.visitor.firstName} ${badge.visitor.lastName}`
          : 'Unknown';

    const buffer = await renderBadgePdf({
      badgeNumber: badge.badgeNumber,
      type: badge.type,
      status: badge.status,
      holderName,
      jobTitle: badge.employee?.jobTitle ?? null,
      department: badge.employee?.department?.name ?? null,
      issueDate: badge.issueDate,
      expiryDate: badge.expiryDate,
      qrPayload: badge.qrPayload,
    });
    return { buffer, filename: `${badge.badgeNumber}.pdf` };
  },

  /** Identity verification: validates the signed QR payload against the live record. */
  async verify(payload: string) {
    const decoded = verifyBadgePayload(payload);
    if (!decoded) return { valid: false, reason: 'Tampered or invalid signature' as const };

    const badge = await badgeRepository.findByQrPayload(payload);
    if (!badge) return { valid: false, reason: 'Badge not found' as const };

    if (badge.status !== BadgeStatus.ACTIVE) {
      return { valid: false, reason: `Badge is ${badge.status}` as const, badge };
    }
    if (badge.expiryDate < new Date()) {
      return { valid: false, reason: 'Badge expired' as const, badge };
    }
    return { valid: true as const, badge };
  },
};
