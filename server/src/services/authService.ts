import { userRepository } from '../repositories/userRepository.js';
import { verifyPassword } from '../utils/password.js';
import {
  generateRefreshToken,
  refreshExpiryDate,
  signAccessToken,
  type AccessTokenPayload,
} from '../utils/jwt.js';
import { ApiError } from '../utils/ApiError.js';

interface Context {
  userAgent?: string;
  ipAddress?: string;
}

type UserWithRole = NonNullable<Awaited<ReturnType<typeof userRepository.findByEmail>>>;

function buildPayload(user: UserWithRole): AccessTokenPayload {
  const permissions = user.role.permissions.map((rp) => rp.permission.key);
  return {
    sub: user.id,
    email: user.email,
    role: user.role.name,
    permissions,
  };
}

function publicUser(user: UserWithRole) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    avatarUrl: user.avatarUrl,
    role: user.role.name,
    roleLabel: user.role.label,
    permissions: user.role.permissions.map((rp) => rp.permission.key),
  };
}

export const authService = {
  async login(email: string, password: string, ctx: Context) {
    const user = await userRepository.findByEmail(email);
    if (!user || !user.isActive) throw ApiError.unauthorized('Invalid credentials');

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) throw ApiError.unauthorized('Invalid credentials');

    const accessToken = signAccessToken(buildPayload(user));
    const refreshToken = generateRefreshToken();
    await userRepository.createRefreshToken({
      token: refreshToken,
      userId: user.id,
      expiresAt: refreshExpiryDate(),
      userAgent: ctx.userAgent,
      ipAddress: ctx.ipAddress,
    });
    await userRepository.updateLastLogin(user.id);

    return { user: publicUser(user), accessToken, refreshToken };
  },

  async refresh(token: string, ctx: Context) {
    const stored = await userRepository.findRefreshToken(token);
    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
      throw ApiError.unauthorized('Invalid or expired refresh token');
    }
    const user = await userRepository.findById(stored.userId);
    if (!user || !user.isActive) throw ApiError.unauthorized('Account unavailable');

    // rotate: revoke old, issue new
    await userRepository.revokeRefreshToken(token);
    const refreshToken = generateRefreshToken();
    await userRepository.createRefreshToken({
      token: refreshToken,
      userId: user.id,
      expiresAt: refreshExpiryDate(),
      userAgent: ctx.userAgent,
      ipAddress: ctx.ipAddress,
    });

    const accessToken = signAccessToken(buildPayload(user));
    return { user: publicUser(user), accessToken, refreshToken };
  },

  async logout(token: string) {
    if (token) await userRepository.revokeRefreshToken(token);
  },

  async me(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.notFound('User not found');
    return publicUser(user);
  },
};
