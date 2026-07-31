import { NextRequest } from 'next/server';
import { handleAssignContactMessage } from '@lib/messages/contact-message.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const PATCH = async (req: NextRequest) => {
  return withErrorHandler(handleAssignContactMessage)(req);
};
