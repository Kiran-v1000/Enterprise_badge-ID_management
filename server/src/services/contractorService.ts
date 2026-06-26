import { BadgeStatus, BadgeType } from '@prisma/client';
import { contractorRepository } from '../repositories/contractorRepository.js';
import { badgeRepository } from '../repositories/badgeRepository.js';
import { ApiError } from '../utils/ApiError.js';
import { signBadgePayload } from '../utils/jwt.js';
import type {
  CreateContractorInput,
  ListContractorQuery,
  UpdateContractorInput,
} from '../validations/contractorValidation.js';

function nextBadgeNumber(): string {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `CON-${new Date().getFullYear()}-${rand}`;
}

export const contractorService = {
  async list(query: ListContractorQuery) {
    const { items, total } = await contractorRepository.list(query);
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
    const contractor = await contractorRepository.findById(id);
    if (!contractor) throw ApiError.notFound('Contractor not found');
    return contractor;
  },

  create(data: CreateContractorInput) {
    return contractorRepository.create({
      ...data,
      contractStart: new Date(data.contractStart),
      contractEnd: new Date(data.contractEnd),
    });
  },

  async update(id: string, data: UpdateContractorInput) {
    await this.getById(id);
    return contractorRepository.update(id, {
      ...data,
      ...(data.contractStart ? { contractStart: new Date(data.contractStart) } : {}),
      ...(data.contractEnd ? { contractEnd: new Date(data.contractEnd) } : {}),
    });
  },

  async remove(id: string) {
    await this.getById(id);
    await contractorRepository.softDelete(id);
    return { id };
  },

  /** Issues a temporary badge expiring at the contract end date. */
  async issueTemporaryBadge(id: string, actorId?: string) {
    const contractor = await this.getById(id);
    if (contractor.contractEnd < new Date()) {
      throw ApiError.badRequest('Cannot issue a badge for an ended contract');
    }
    const badgeNumber = nextBadgeNumber();
    const qrPayload = signBadgePayload({
      b: badgeNumber,
      c: contractor.id,
      t: BadgeType.TEMPORARY,
      x: contractor.contractEnd.getTime(),
    });
    const badge = await badgeRepository.create({
      badgeNumber,
      type: BadgeType.TEMPORARY,
      status: BadgeStatus.ACTIVE,
      qrPayload,
      barcodeValue: badgeNumber,
      expiryDate: contractor.contractEnd,
      contractor: { connect: { id: contractor.id } },
    });
    await badgeRepository.addHistory(badge.id, 'ISSUED', actorId, 'Temporary contractor badge issued');
    return badge;
  },

  runAutoExpiry() {
    return contractorRepository.expireOverdueBadges();
  },
};
