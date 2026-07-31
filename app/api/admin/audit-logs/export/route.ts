import { NextRequest } from 'next/server';
import { handleExportAuditLogsCsv } from '@lib/audit/audit-log.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest) => {
  return withErrorHandler(handleExportAuditLogsCsv)(req);
};
