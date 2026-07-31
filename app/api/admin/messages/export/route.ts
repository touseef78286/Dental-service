import { NextRequest } from 'next/server';
import { handleExportContactMessagesCsv } from '@lib/messages/contact-message.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest) => {
  return withErrorHandler(handleExportContactMessagesCsv)(req);
};
