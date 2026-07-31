import { NextRequest } from 'next/server';
import { handleDeleteHoliday } from '@lib/clinic/clinic-settings.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const DELETE = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleDeleteHoliday(r, resolvedParams))(req);
};
