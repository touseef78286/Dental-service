import { SignJWT, jwtVerify, JWTPayload } from 'jose';
import { cookies } from 'next/headers';

export type Role = 'ADMIN' | 'DOCTOR' | 'RECEPTIONIST';

export interface SessionPayload extends JWTPayload {
  id: string;
  email: string;
  role: Role;
  name: string;
}

const SESSION_LIFETIME_SEC = 60 * 60; // 1 hour
export const COOKIE_NAME = 'admin_session';

const SESSION_ISSUER = 'anas-dental-services-admin';
const SESSION_AUDIENCE = 'anas-dental-services-admin';

const DEV_FALLBACK_SECRET = 'dev-only-fallback-secret-not-for-production';

/**
 * Returns the encoded JWT secret key.
 * - In production a JWT_SECRET of at least 32 chars is MANDATORY (throws otherwise).
 * - In development a fallback secret is used (never in production).
 */
export function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    if (!secret || secret.length < 32) {
      throw new Error(
        '[Security Error] JWT_SECRET must be set to a value of at least 32 characters in production!',
      );
    }
    return new TextEncoder().encode(secret);
  }

  if (secret) {
    return new TextEncoder().encode(secret);
  }

  // Development-only fallback. Never used in production (guarded above).
  return new TextEncoder().encode(DEV_FALLBACK_SECRET);
}

/**
 * Verifies a raw JWT string and returns its SessionPayload if valid.
 * Enforces issuer and audience claims to prevent token cross-environment reuse.
 */
export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const secretKey = getJwtSecretKey();
    const { payload } = await jwtVerify(token, secretKey, {
      issuer: SESSION_ISSUER,
      audience: SESSION_AUDIENCE,
    });
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

/**
 * Creates a JWT and sets it in an HttpOnly cookie.
 */
export async function createSession(
  payload: Omit<SessionPayload, keyof JWTPayload>,
): Promise<void> {
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_SEC * 1000);
  const secretKey = getJwtSecretKey();

  const jwt = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(SESSION_ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(secretKey);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  });
}

/**
 * Reads the HttpOnly cookie and verifies the JWT.
 */
export async function verifySession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(COOKIE_NAME);

  if (!sessionCookie || !sessionCookie.value) {
    return null;
  }

  return await verifyToken(sessionCookie.value);
}

/**
 * Clears the session cookie with explicit expiration and path.
 */
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires: new Date(0),
    sameSite: 'lax',
    path: '/',
  });
}
