import { api } from './axios';
import type { Badge, Contractor, PageMeta } from '@/types';

export interface ContractorListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: 'active' | 'expiring' | 'expired';
}

export interface ContractorPayload {
  contractorCode: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  vendorName: string;
  contractStart: string;
  contractEnd: string;
}

export async function fetchContractors(
  params: ContractorListParams,
): Promise<{ items: Contractor[]; meta: PageMeta }> {
  const { data } = await api.get('/contractors', { params });
  return { items: data.data, meta: data.meta };
}

export async function createContractor(payload: ContractorPayload): Promise<Contractor> {
  const { data } = await api.post('/contractors', payload);
  return data.data;
}

export async function issueContractorBadge(id: string): Promise<Badge> {
  const { data } = await api.post(`/contractors/${id}/badge`);
  return data.data;
}

export async function deleteContractor(id: string): Promise<void> {
  await api.delete(`/contractors/${id}`);
}
