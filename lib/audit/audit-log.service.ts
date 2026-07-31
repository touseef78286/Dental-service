import { NotFoundError } from '@lib/middleware/api-error-handler';
import { findAuditLogs, findAuditLogById, AuditLogListResult } from './audit-log.repository';
import type { AuditLogQueryInput } from './audit-log.validators';

// ---------------------------------------------------------------------------
// Read operations (strictly read-only — no mutation functions exist by design)
// ---------------------------------------------------------------------------

export async function getAuditLogsList(
  queryInput: AuditLogQueryInput,
): Promise<AuditLogListResult> {
  return await findAuditLogs(queryInput);
}

export async function getAuditLogDetails(id: string) {
  const log = await findAuditLogById(id);
  if (!log) {
    throw new NotFoundError('Audit log entry not found.');
  }
  return log;
}

// ---------------------------------------------------------------------------
// CSV export (filter-aware)
// ---------------------------------------------------------------------------

function escapeCsv(str: string | null | undefined): string {
  if (!str) return '""';
  // Neutralize spreadsheet formula injection (cells beginning with =, +, -, @, tab, CR).
  const sanitized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = sanitized.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Generates formatted CSV string for export respecting search, filters, and sort options.
 *
 * PII redaction policy: only identifiers and event metadata are exported — never
 * contact message bodies, phone numbers, or password hashes.
 */
export async function generateAuditLogsCsv(queryInput: AuditLogQueryInput): Promise<string> {
  // Overwrite pageSize to fetch all matching records (up to 5000)
  const exportQuery = { ...queryInput, page: 1, pageSize: 5000 };
  const { items } = await findAuditLogs(exportQuery);

  const headers = [
    'Action',
    'Actor Name',
    'Actor Email',
    'User ID',
    'IP Address',
    'User Agent',
    'Created At',
  ];

  const rows = items.map((item) => {
    const createdStr = new Date(item.createdAt).toISOString();

    return [
      escapeCsv(item.action),
      escapeCsv(item.actorName || ''),
      escapeCsv(item.email || ''),
      escapeCsv(item.userId || ''),
      escapeCsv(item.ipAddress || ''),
      escapeCsv(item.userAgent || ''),
      escapeCsv(createdStr),
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}
