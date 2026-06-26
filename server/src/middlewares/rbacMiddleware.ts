import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError.js';

/**
 * Guards a route by required permission key(s). A user passes if they hold ALL
 * listed permissions. ADMIN role implicitly holds the wildcard "*".
 */
export function requirePermission(...required: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const user = req.user;
    if (!user) return next(ApiError.unauthorized());

    const held = new Set(user.permissions);
    if (held.has('*')) return next();

    const missing = required.filter((p) => !held.has(p));
    if (missing.length > 0) {
      return next(ApiError.forbidden(`Missing permission(s): ${missing.join(', ')}`));
    }
    next();
  };
}

/** Guards a route by role name(s). */
export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const user = req.user;
    if (!user) return next(ApiError.unauthorized());
    if (!roles.includes(user.role)) {
      return next(ApiError.forbidden(`Requires role: ${roles.join(' | ')}`));
    }
    next();
  };
}
