import { type Prisma } from '@prisma/client';
import { prisma } from '@lib/prisma';
import { pktDateToUtcBounds } from '@utils/datetime';
import { AuditLogQueryInput } from './audit-log.validators';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AuditLogItem {
  id: string;
  action: string;
  userId: string | null;
  actorName: string | null;
  email: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
}

export interface AuditLogListResult {
  items: AuditLogItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ---------------------------------------------------------------------------
// Queries (Strictly Database Layer Only — read-only)
// ---------------------------------------------------------------------------

/**
 * Paginated, filterable, sortable read of AuditLog rows.
 *
 * PII redaction policy (DEC-025): the AuditLog table only ever stores
 * identifiers and event metadata — it never stores contact message bodies,
 * phone numbers, or password hashes. The `select` below restricts the
 * projection to safe fields only, keeping the minimum-data principle.
 */
export async function findAuditLogs(query: AuditLogQueryInput): Promise<AuditLogListResult> {
  const where: Prisma.AuditLogWhereInput = {};

  // Free-text search across event metadata (action, actor email, IP, user agent)
  if (query.search && query.search.trim()) {
    const s = query.search.trim();
    where.OR = [
      { action: { contains: s, mode: 'insensitive' } },
      { email: { contains: s, mode: 'insensitive' } },
      { ipAddress: { contains: s, mode: 'insensitive' } },
      { userAgent: { contains: s, mode: 'insensitive' } },
    ];
  }

  // Action prefix filter (e.g. "LOGIN_" or "CONTACT_MESSAGE_")
  if (query.action && query.action.trim()) {
    where.action = { startsWith: query.action.trim() };
  }

  // Actor email filter
  if (query.email && query.email.trim()) {
    where.email = { contains: query.email.trim(), mode: 'insensitive' };
  }

  if (query.userId) {
    where.userId = query.userId;
  }

  if (query.dateFrom || query.dateTo) {
    where.createdAt = {};
    if (query.dateFrom) {
      const from = pktDateToUtcBounds(query.dateFrom);
      if (from) where.createdAt.gte = from.gte;
    }
    if (query.dateTo) {
      const to = pktDateToUtcBounds(query.dateTo);
      if (to) where.createdAt.lte = to.lte;
    }
  }

  const orderBy: Prisma.AuditLogOrderByWithRelationInput = {
    [query.sortBy]: query.sortOrder,
  };

  const skip = (query.page - 1) * query.pageSize;

  const [rawItems, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy,
      skip,
      take: query.pageSize,
      include: {
        user: { select: { id: true, name: true } },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);

  // Safe projection — never surface anything beyond identifiers + event metadata
  const items: AuditLogItem[] = rawItems.map((log) => ({
    id: log.id,
    action: log.action,
    userId: log.userId,
    actorName: log.user?.name ?? null,
    email: log.email,
    ipAddress: log.ipAddress,
    userAgent: log.userAgent,
    createdAt: log.createdAt,
  }));

  const totalPages = Math.ceil(total / query.pageSize) || 1;

  return {
    items,
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages,
  };
}

/**
 * Single AuditLog detail — used by the read-only detail drawer.
 */
export async function findAuditLogById(id: string) {
  return prisma.auditLog.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
  });
}
