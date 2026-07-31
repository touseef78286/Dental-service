import { prisma } from '@lib/prisma';
import { User } from '@prisma/client';

export class AuthRepository {
  /**
   * Retrieves a user by their email address.
   */
  async findByEmail(email: string): Promise<User | null> {
    return await prisma.user.findUnique({
      where: { email },
    });
  }

  /**
   * Records a failed login attempt. Reset attempts if previous lockout expired, or lock if threshold reached.
   */
  async recordLoginFailure(
    userId: string,
    currentAttempts: number,
    lockedUntil: Date | null,
    lockThreshold: number,
    lockMinutes: number,
  ): Promise<void> {
    const isLockoutExpired = lockedUntil && lockedUntil <= new Date();
    const newAttempts = isLockoutExpired ? 1 : currentAttempts + 1;
    let newLockedUntil: Date | null = null;

    if (newAttempts >= lockThreshold) {
      newLockedUntil = new Date(Date.now() + lockMinutes * 60000);
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        failedLoginAttempts: newAttempts,
        lockedUntil: newLockedUntil,
      },
    });
  }

  /**
   * Resets login failures and updates last login time on success.
   */
  async recordLoginSuccess(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });
  }

  /**
   * Writes an event to the AuditLog.
   */
  async createAuditLog(data: {
    action: string;
    userId?: string;
    email?: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    await prisma.auditLog.create({
      data: {
        action: data.action,
        userId: data.userId || null,
        email: data.email || null,
        ipAddress: data.ipAddress || null,
        userAgent: data.userAgent || null,
      },
    });
  }
}
