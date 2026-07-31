import { NextRequest, NextResponse } from 'next/server';
import { getIpAddress } from '@lib/middleware/rate-limiter';
import { loginSchema } from './auth.validator';
import { AuthService } from './auth.service';
import { verifySession } from './session';
import { UnauthorizedError } from '@lib/middleware/api-error-handler';

const authService = new AuthService();

function getUserAgent(req: NextRequest): string {
  return req.headers.get('user-agent') || 'unknown';
}

export async function handleLogin(req: NextRequest): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const parseResult = loginSchema.safeParse(body);
  if (!parseResult.success) {
    // Let withErrorHandler normalize the Zod error shape to { error, details }.
    throw parseResult.error;
  }

  const ipAddress = getIpAddress(req);
  const userAgent = getUserAgent(req);

  await authService.login(parseResult.data, ipAddress, userAgent);
  return NextResponse.json({ success: true, message: 'Login successful' }, { status: 200 });
}

export async function handleLogout(req: NextRequest): Promise<Response> {
  const session = await verifySession();
  const ipAddress = getIpAddress(req);
  const userAgent = getUserAgent(req);

  await authService.logout(session?.id || null, session?.email || null, ipAddress, userAgent);

  return NextResponse.json({ success: true, message: 'Logged out successfully' }, { status: 200 });
}

export async function handleGetSession(_req: NextRequest): Promise<Response> {
  const session = await verifySession();

  if (!session) {
    throw new UnauthorizedError('Not authenticated');
  }

  return NextResponse.json({ success: true, session }, { status: 200 });
}
