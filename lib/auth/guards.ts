import { verifySession, type SessionPayload, type Role } from './session';
import { prisma } from '@lib/prisma';
import { UnauthorizedError, ForbiddenError } from '@lib/middleware/api-error-handler';

/**
 * Shared authorization guard — the SINGLE source of truth for admin RBAC.
 *
 * Steps performed on every admin request:
 *  1. Verifies the JWT session cookie.
 *  2. Checks the role stored in the token against the allowed roles.
 *  3. Re-validates the account's `isActive` flag in the DB so that
 *     deactivated users lose access IMMEDIATELY (not after token expiry).
 *
 * Returns the session payload on success, or throws UnauthorizedError / ForbiddenError.
 */
export async function requireRole(allowedRoles: Role[]): Promise<SessionPayload> {
  const session = await verifySession();

  if (!session) {
    throw new UnauthorizedError('Unauthorized. Please log in.');
  }

  if (!allowedRoles.includes(session.role)) {
    throw new ForbiddenError('Forbidden. Insufficient privileges.');
  }

  // Re-verify the user still exists and is active (revokes deactivated accounts instantly).
  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { isActive: true },
  });

  if (!user || !user.isActive) {
    throw new UnauthorizedError('Unauthorized. Account is no longer active.');
  }

  return session;
}

/**
 * ADMIN-only guard.
 */
export async function requireAdminSession(): Promise<SessionPayload> {
  return requireRole(['ADMIN']);
}

/**
 * Guard allowing any authenticated + active staff role (ADMIN / DOCTOR / RECEPTIONIST).
 * Used for module list endpoints where the data is not sensitive but the route is admin-only.
 */
export async function requireAnyStaffSession(): Promise<SessionPayload> {
  return requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']);
}

/**
 * Compatibility wrapper used by controllers that need fine-grained per-route roles.
 */
export async function requireRoleSession(allowedRoles: Role[]): Promise<SessionPayload> {
  return requireRole(allowedRoles);
}
