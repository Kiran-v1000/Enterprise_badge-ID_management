import { api } from './axios';
import type { Employee, PageMeta } from '@/types';

export interface EmployeeListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  departmentId?: string;
  isActive?: boolean;
}

export async function fetchEmployees(
  params: EmployeeListParams,
): Promise<{ items: Employee[]; meta: PageMeta }> {
  const { data } = await api.get('/employees', { params });
  return { items: data.data, meta: data.meta };
}

export async function fetchEmployee(id: string): Promise<Employee> {
  const { data } = await api.get(`/employees/${id}`);
  return data.data;
}

export async function createEmployee(payload: Partial<Employee>): Promise<Employee> {
  const { data } = await api.post('/employees', payload);
  return data.data;
}

export async function updateEmployee(id: string, payload: Partial<Employee>): Promise<Employee> {
  const { data } = await api.patch(`/employees/${id}`, payload);
  return data.data;
}

export async function deleteEmployee(id: string): Promise<void> {
  await api.delete(`/employees/${id}`);
}
