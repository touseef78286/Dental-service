import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@lib/middleware/api-error-handler';
import { createRateLimiter, getIpAddress } from '@lib/middleware/rate-limiter';
import { PublicContactSchema } from '@lib/messages/contact-message.validators';
import { submitContactMessage } from '@lib/messages/contact-message.service';

// Allow 3 contact messages per IP per hour
const limiter = createRateLimiter({
  maxRequests: 3,
  windowMs: 3600000,
});

/**
 * POST /api/contact
 *
 * Submits a contact form message.
 * - Validated with the shared Zod schema.
 * - Written through the service/repository layer.
 * - Rate limited: 3 requests per hour per IP.
 */
async function handleSubmitContact(req: NextRequest): Promise<Response> {
  const ip = getIpAddress(req);
  const result = await limiter.limit(ip);

  if (!result.success) {
    return NextResponse.json(
      { success: false, message: 'Too many messages. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((result.reset - Date.now()) / 1000).toString(),
        },
      },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = PublicContactSchema.parse(body);
  await submitContactMessage(input);

  return NextResponse.json(
    { success: true, message: 'Message sent successfully' },
    { status: 201 },
  );
}

export const POST = withErrorHandler(handleSubmitContact);
