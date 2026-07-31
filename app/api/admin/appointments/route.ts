import { NextRequest } from 'next/server';
import { handleGetAdminAppointments } from '@lib/appointments/appointment.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest) => {
  return withErrorHandler(handleGetAdminAppointments)(req);
};
