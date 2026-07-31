import { NextRequest } from 'next/server';
import { handleGetHolidays, handleCreateHoliday } from '@lib/clinic/clinic-settings.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest) => {
  return withErrorHandler(handleGetHolidays)(req);
};

export const POST = async (req: NextRequest) => {
  return withErrorHandler(handleCreateHoliday)(req);
};
