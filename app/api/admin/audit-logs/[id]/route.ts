import { NextRequest } from 'next/server';
import { handleGetAuditLogById } from '@lib/audit/audit-log.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleGetAuditLogById(r, resolvedParams))(req);
};
