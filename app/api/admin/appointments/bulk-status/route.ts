import { NextRequest } from 'next/server';
import { handleBulkAppointmentStatus } from '@lib/appointments/appointment.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const POST = async (req: NextRequest) => {
  return withErrorHandler(handleBulkAppointmentStatus)(req);
};
