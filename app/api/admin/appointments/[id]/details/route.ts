import { NextRequest } from 'next/server';
import { handleUpdateAppointmentDetails } from '@lib/appointments/appointment.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const PATCH = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleUpdateAppointmentDetails(r, resolvedParams))(req);
};
