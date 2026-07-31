import { NextRequest } from 'next/server';
import { handleGetPublicServices } from '@lib/public/public-content.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

// GET /api/services
// Public read-only endpoint. Cache-Control is set in the controller and mirrors
// the shared PUBLIC_CONTENT_REVALIDATE interval (Frozen Specification §7).
export const GET = async (req: NextRequest) => {
  return withErrorHandler(handleGetPublicServices)(req);
};
