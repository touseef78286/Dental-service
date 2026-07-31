import { NextRequest, NextResponse } from 'next/server';
import { AuditLogQuerySchema } from './audit-log.validators';
import { getAuditLogsList, getAuditLogDetails, generateAuditLogsCsv } from './audit-log.service';
import { requireAdminSession } from '@lib/auth/guards';

/**
 * GET /api/admin/audit-logs — paginated, filterable, sortable list.
 */
export async function handleGetAuditLogs(req: NextRequest): Promise<Response> {
  const session = await requireAdminSession();

  const { searchParams } = new URL(req.url);
  const queryObj: Record<string, unknown> = {};
  searchParams.forEach((value, key) => {
    if (value) queryObj[key] = value;
  });

  const query = AuditLogQuerySchema.parse(queryObj);
  const result = await getAuditLogsList(query);

  return NextResponse.json({
    success: true,
    ...result,
    actor: { id: session.id, role: session.role },
  });
}

/**
 * GET /api/admin/audit-logs/[id] — single entry detail.
 */
export async function handleGetAuditLogById(
  _req: NextRequest,
  params: { id: string },
): Promise<Response> {
  await requireAdminSession();

  const log = await getAuditLogDetails(params.id);
  return NextResponse.json({ success: true, log });
}

/**
 * GET /api/admin/audit-logs/export — filter-aware CSV download (ADMIN only).
 */
export async function handleExportAuditLogsCsv(req: NextRequest): Promise<Response> {
  await requireAdminSession();

  const { searchParams } = new URL(req.url);
  const queryObj: Record<string, unknown> = {};
  searchParams.forEach((value, key) => {
    if (value) queryObj[key] = value;
  });

  const query = AuditLogQuerySchema.parse(queryObj);
  const csvContent = await generateAuditLogsCsv(query);

  const filename = `audit_logs_export_${new Date().toISOString().slice(0, 10)}.csv`;

  return new Response(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
