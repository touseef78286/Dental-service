import { NextRequest } from 'next/server';
import { handleGetSettings, handleUpdateSettings } from '@lib/clinic/clinic-settings.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest) => {
  return withErrorHandler(handleGetSettings)(req);
};

export const PATCH = async (req: NextRequest) => {
  return withErrorHandler(handleUpdateSettings)(req);
};
