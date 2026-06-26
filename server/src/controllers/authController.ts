import type { Request, Response } from 'express';
import { authService } from '../services/authService.js';
import { asyncHandler } from '../middlewares/errorMiddleware.js';
import { ok } from '../utils/responseHandler.js';
import { recordAudit } from '../services/auditService.js';
import { ApiError } from '../utils/ApiError.js';

const REFRESH_COOKIE = 'ebims_rt';
const cookieOpts = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function ctx(req: Request) {
  return { userAgent: req.headers['user-agent'], ipAddress: req.ip };
}

export const authController = {
  login: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password, ctx(req));
    res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOpts);
    await recordAudit({ actorId: result.user.id, action: 'auth.login', entity: 'User', entityId: result.user.id, ipAddress: req.ip });
    return ok(res, { user: result.user, accessToken: result.accessToken }, 'Logged in');
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const token = req.cookies?.[REFRESH_COOKIE] ?? req.body?.refreshToken;
    if (!token) throw ApiError.unauthorized('No refresh token provided');
    const result = await authService.refresh(token, ctx(req));
    res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOpts);
    return ok(res, { user: result.user, accessToken: result.accessToken }, 'Token refreshed');
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    const token = req.cookies?.[REFRESH_COOKIE] ?? req.body?.refreshToken;
    await authService.logout(token);
    res.clearCookie(REFRESH_COOKIE, { path: '/' });
    return ok(res, null, 'Logged out');
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.me(req.user!.sub);
    return ok(res, user);
  }),
};
