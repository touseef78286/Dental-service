import { NextRequest } from 'next/server';
import {
  handleGetContactMessages,
  handleBulkContactMessages,
} from '@lib/messages/contact-message.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest) => {
  return withErrorHandler(handleGetContactMessages)(req);
};

export const PATCH = async (req: NextRequest) => {
  return withErrorHandler(handleBulkContactMessages)(req);
};
