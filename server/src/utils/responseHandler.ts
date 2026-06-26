import type { Response } from 'express';

/** Standard success envelope so every endpoint returns a consistent shape. */
export function ok<T>(res: Response, data: T, message = 'OK', status = 200) {
  return res.status(status).json({ success: true, message, data });
}

export function created<T>(res: Response, data: T, message = 'Created') {
  return ok(res, data, message, 201);
}

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export function paginated<T>(res: Response, items: T[], meta: PageMeta, message = 'OK') {
  return res.status(200).json({ success: true, message, data: items, meta });
}
