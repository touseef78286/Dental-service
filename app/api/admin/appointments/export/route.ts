import { NextRequest } from 'next/server';
import { handleExportAppointmentsCsv } from '@lib/appointments/appointment.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest) => {
  return withErrorHandler(handleExportAppointmentsCsv)(req);
};
