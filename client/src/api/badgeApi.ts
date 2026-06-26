import { api } from './axios';
import type { Badge, BadgeStatus, PageMeta } from '@/types';

export interface BadgeListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: BadgeStatus;
  type?: string;
}

export async function fetchBadges(
  params: BadgeListParams,
): Promise<{ items: Badge[]; meta: PageMeta }> {
  const { data } = await api.get('/badges', { params });
  return { items: data.data, meta: data.meta };
}

export async function fetchBadge(id: string): Promise<Badge> {
  const { data } = await api.get(`/badges/${id}`);
  return data.data;
}

export async function fetchBadgeArtifacts(
  id: string,
): Promise<{ badge: Badge; qr: string; barcode: string }> {
  const { data } = await api.get(`/badges/${id}/artifacts`);
  return data.data;
}

export async function createBadge(payload: {
  employeeId: string;
  type?: string;
  expiryDate?: string;
}): Promise<Badge> {
  const { data } = await api.post('/badges', payload);
  return data.data;
}

export async function changeBadgeStatus(
  id: string,
  status: BadgeStatus,
  notes?: string,
): Promise<Badge> {
  const { data } = await api.patch(`/badges/${id}/status`, { status, notes });
  return data.data;
}

export async function reissueBadge(id: string): Promise<Badge> {
  const { data } = await api.post(`/badges/${id}/reissue`);
  return data.data;
}

export function badgePdfUrl(id: string): string {
  const base = import.meta.env.VITE_API_URL ?? '/api';
  return `${base}/badges/${id}/pdf`;
}

export async function verifyBadge(
  payload: string,
): Promise<{ valid: boolean; reason?: string; badge?: Badge }> {
  const { data } = await api.post('/badges/verify', { payload });
  return data.data;
}
