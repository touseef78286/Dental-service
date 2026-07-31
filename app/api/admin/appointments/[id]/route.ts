import { NextRequest } from 'next/server';
import { handleGetAppointmentById } from '@lib/appointments/appointment.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleGetAppointmentById(r, resolvedParams))(req);
};
