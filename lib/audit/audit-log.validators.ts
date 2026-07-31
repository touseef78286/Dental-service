import { z } from 'zod';

// ---------------------------------------------------------------------------
// Audit Log Query Schema (read-only viewer)
// ---------------------------------------------------------------------------

export const AuditLogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  action: z.string().optional(),
  email: z.string().optional(),
  userId: z.string().optional(),
  dateFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'dateFrom must be in YYYY-MM-DD format')
    .optional(),
  dateTo: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'dateTo must be in YYYY-MM-DD format')
    .optional(),
  sortBy: z.enum(['createdAt', 'action', 'email']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type AuditLogQueryInput = z.infer<typeof AuditLogQuerySchema>;

// ---------------------------------------------------------------------------
// Detail schema — no mutation endpoints exist by design (DEC-025).
// AuditLog is strictly append-only.
// ---------------------------------------------------------------------------
