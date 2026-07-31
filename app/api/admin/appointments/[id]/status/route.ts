import { NextRequest } from 'next/server';
import { handleUpdateAppointmentStatus } from '@lib/appointments/appointment.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const PATCH = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleUpdateAppointmentStatus(r, resolvedParams))(req);
};
