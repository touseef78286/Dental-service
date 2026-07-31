import { AuthRepository } from './auth.repository';
import { comparePassword } from './password';
import { createSession, deleteSession } from './session';
import { LoginRequest } from './auth.validator';
import { UnauthorizedError } from '@lib/middleware/api-error-handler';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

// A fixed bcrypt hash used to equalize the timing side-channel when the
// submitted email does not exist (prevents user enumeration via timing).
const DUMMY_PASSWORD_HASH = '$2b$12$hggIufj.iQtXTOXSprLvPuv9GjCwuqPuqm4VFAV8NJYDgxDalbrKe';
export class AuthService {
  private repository: AuthRepository;

  constructor() {
    this.repository = new AuthRepository();
  }

  /**
   * Processes a login attempt.
   * Throws UnauthorizedError with a GENERIC message for every failure mode so
   * that attackers cannot enumerate which emails exist or whether an account
   * is locked/deactivated (details are only persisted to the AuditLog).
   */
  async login(data: LoginRequest, ipAddress: string, userAgent: string): Promise<void> {
    const user = await this.repository.findByEmail(data.email);

    if (!user) {
      // Equalize response timing with the bcrypt compare below.
      await comparePassword(data.password, DUMMY_PASSWORD_HASH);
      await this.repository.createAuditLog({
        action: 'LOGIN_FAILURE',
        email: data.email,
        ipAddress,
        userAgent,
      });
      throw new UnauthorizedError('Invalid email or password.');
    }

    if (!user.isActive) {
      await this.repository.createAuditLog({
        action: 'LOGIN_FAILURE_INACTIVE',
        userId: user.id,
        email: data.email,
        ipAddress,
        userAgent,
      });
      throw new UnauthorizedError('Invalid email or password.');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      await this.repository.createAuditLog({
        action: 'LOGIN_FAILURE_LOCKED',
        userId: user.id,
        email: data.email,
        ipAddress,
        userAgent,
      });
      throw new UnauthorizedError('Invalid email or password.');
    }

    const isValidPassword = await comparePassword(data.password, user.passwordHash);

    if (!isValidPassword) {
      await this.repository.recordLoginFailure(
        user.id,
        user.failedLoginAttempts,
        user.lockedUntil,
        MAX_LOGIN_ATTEMPTS,
        LOCKOUT_MINUTES,
      );
      await this.repository.createAuditLog({
        action: 'LOGIN_FAILURE',
        userId: user.id,
        email: data.email,
        ipAddress,
        userAgent,
      });
      throw new UnauthorizedError('Invalid email or password.');
    }

    // Success
    await this.repository.recordLoginSuccess(user.id);
    await this.repository.createAuditLog({
      action: 'LOGIN_SUCCESS',
      userId: user.id,
      email: data.email,
      ipAddress,
      userAgent,
    });

    // Create session (sets cookie)
    await createSession({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  }

  /**
   * Processes a logout.
   */
  async logout(
    userId: string | null,
    email: string | null,
    ipAddress: string,
    userAgent: string,
  ): Promise<void> {
    await deleteSession();

    await this.repository.createAuditLog({
      action: 'LOGOUT',
      userId: userId || undefined,
      email: email || undefined,
      ipAddress,
      userAgent,
    });
  }
}
