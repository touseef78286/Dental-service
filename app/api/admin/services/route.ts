import { NextRequest } from 'next/server';
import { handleGetServices, handleCreateService } from '@lib/services/dental-service.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest) => {
  return withErrorHandler(handleGetServices)(req);
};

export const POST = async (req: NextRequest) => {
  return withErrorHandler(handleCreateService)(req);
};
