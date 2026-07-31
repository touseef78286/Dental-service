import { NextRequest, NextResponse } from 'next/server';
import { handleLogin } from '@lib/auth/auth.controller';
import { createRateLimiter, getIpAddress } from '@lib/middleware/rate-limiter';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

// Rate limit: 5 login attempts per 15 minutes per IP
const loginLimiter = createRateLimiter({
  maxRequests: 5,
  windowMs: 15 * 60 * 1000,
});

export const POST = async (req: NextRequest) => {
  const ip = getIpAddress(req);
  const result = await loginLimiter.limit(ip);

  if (!result.success) {
    return NextResponse.json(
      { success: false, message: 'Too many login attempts. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((result.reset - Date.now()) / 1000).toString(),
        },
      },
    );
  }

  return withErrorHandler(handleLogin)(req);
};
