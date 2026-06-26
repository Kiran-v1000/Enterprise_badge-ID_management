import { employeeRepository } from '../repositories/employeeRepository.js';
import { ApiError } from '../utils/ApiError.js';
import type {
  CreateEmployeeInput,
  ListEmployeeQuery,
  UpdateEmployeeInput,
} from '../validations/employeeValidation.js';

export const employeeService = {
  async list(query: ListEmployeeQuery) {
    const { items, total } = await employeeRepository.list(query);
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
    const employee = await employeeRepository.findById(id);
    if (!employee) throw ApiError.notFound('Employee not found');
    return employee;
  },

  create(data: CreateEmployeeInput) {
    return employeeRepository.create(data);
  },

  async update(id: string, data: UpdateEmployeeInput) {
    await this.getById(id);
    return employeeRepository.update(id, data);
  },

  async remove(id: string) {
    await this.getById(id);
    await employeeRepository.softDelete(id);
    return { id };
  },
};
