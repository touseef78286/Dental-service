import { NextRequest } from 'next/server';
import { handleBulkServiceActive } from '@lib/services/dental-service.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const POST = async (req: NextRequest) => {
  return withErrorHandler(handleBulkServiceActive)(req);
};
