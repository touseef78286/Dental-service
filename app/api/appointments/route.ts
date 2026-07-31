import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@lib/middleware/api-error-handler';
import { handleCreateAppointment } from '@lib/appointments/appointment.controller';
import { createRateLimiter, getIpAddress } from '@lib/middleware/rate-limiter';

// Allow 5 bookings per IP per hour (3600000 ms)
const limiter = createRateLimiter({
  maxRequests: 5,
  windowMs: 3600000,
});

/**
 * POST /api/appointments
 *
 * Books an appointment slot.
 * - Validates all input fields (name, email, phone, serviceId, dateTime, notes)
 * - Checks the requested slot is within clinic hours (from ClinicSettings)
 * - Prevents double-booking via a DB transaction + @@unique([serviceId, dateTime])
 * - Generates appointment numbers atomically using INSERT...ON CONFLICT DO UPDATE
 * - Rate limited: 5 requests per hour per IP.
 *
 * Responses:
 *   201  { success: true, appointmentNumber, message }
 *   400  Validation error (ZodError)
 *   409  Slot already booked
 *   422  Outside clinic hours / holiday / past date
 *   429  Too Many Requests (Rate limit exceeded)
 *   500  Unexpected server error
 */
export const POST = async (req: NextRequest) => {
  const ip = getIpAddress(req);
  const result = await limiter.limit(ip);

  if (!result.success) {
    return NextResponse.json(
      { success: false, message: 'Too many booking requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((result.reset - Date.now()) / 1000).toString(),
        },
      },
    );
  }

  // Pass to existing controller logic wrapped with error handler
  return withErrorHandler(handleCreateAppointment)(req);
};
