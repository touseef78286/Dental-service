import { z } from 'zod';
import { optionalPhoneSchema } from '@lib/validation/phone';

// ---------------------------------------------------------------------------
// Public Contact Form Schema
// ---------------------------------------------------------------------------

export const PublicContactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(120).trim(),
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  phone: optionalPhoneSchema,
  subject: z.string().max(150).optional(),
  message: z.string().min(10, 'Message must be at least 10 characters').max(2000).trim(),
});

export type PublicContactInput = z.infer<typeof PublicContactSchema>;

// ---------------------------------------------------------------------------
// Admin Query Schema
// ---------------------------------------------------------------------------

export const AdminContactQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  isRead: z.enum(['true', 'false']).optional(),
  assignedToId: z.string().optional(),
  dateFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'dateFrom must be in YYYY-MM-DD format')
    .optional(),
  dateTo: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'dateTo must be in YYYY-MM-DD format')
    .optional(),
  sortBy: z.enum(['createdAt', 'name', 'email', 'updatedAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type AdminContactQueryInput = z.infer<typeof AdminContactQuerySchema>;

// ---------------------------------------------------------------------------
// Update Status Schema (read/unread/replied transitions with OCC)
// ---------------------------------------------------------------------------

export const UpdateContactMessageStatusSchema = z.object({
  isRead: z.boolean().optional(),
  replied: z.boolean().optional(),
  expectedUpdatedAt: z.string().optional(), // For Optimistic Concurrency Control
});

export type UpdateContactMessageStatusInput = z.infer<typeof UpdateContactMessageStatusSchema>;

// ---------------------------------------------------------------------------
// Assign Schema
// ---------------------------------------------------------------------------

export const AssignContactMessageSchema = z.object({
  messageId: z.string().min(1, 'messageId is required'),
  assignedToId: z.string().nullable(),
  expectedUpdatedAt: z.string().optional(), // For Optimistic Concurrency Control
});

export type AssignContactMessageInput = z.infer<typeof AssignContactMessageSchema>;

// ---------------------------------------------------------------------------
// Bulk Status Schema
// ---------------------------------------------------------------------------

export const BulkContactMessageStatusSchema = z.object({
  messageIds: z.array(z.string().min(1)).min(1, 'At least one message ID is required'),
  operation: z.enum(['mark_read', 'mark_unread', 'delete']),
});

export type BulkContactMessageStatusInput = z.infer<typeof BulkContactMessageStatusSchema>;
