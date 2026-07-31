import { NextRequest } from 'next/server';
import { handleLogout } from '@lib/auth/auth.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const POST = async (req: NextRequest) => {
  return withErrorHandler(handleLogout)(req);
};
