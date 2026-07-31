import { NextRequest } from 'next/server';
import { handleGetSession } from '@lib/auth/auth.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest) => {
  return withErrorHandler(handleGetSession)(req);
};
