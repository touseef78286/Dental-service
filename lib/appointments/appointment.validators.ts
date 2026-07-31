import { z } from 'zod';
import { AppointmentStatus } from '@prisma/client';
import { phoneSchema } from '@lib/validation/phone';

// ---------------------------------------------------------------------------
// Appointment Public Schemas
// ---------------------------------------------------------------------------

export const CreateAppointmentSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be 80 characters or fewer')
    .trim(),
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  phone: phoneSchema,
  serviceId: z.string().min(1, 'Service ID is required'),
  dateTime: z
    .string()
    .min(1, 'dateTime is required')
    .refine(
      (val) => !isNaN(new Date(val).getTime()),
      'dateTime must be a valid ISO 8601 datetime string',
    ),
  notes: z.string().max(500, 'Notes must be 500 characters or fewer').optional(),
});

export type CreateAppointmentInput = z.infer<typeof CreateAppointmentSchema>;

export const AvailabilityQuerySchema = z.object({
  serviceId: z.string().min(1, 'serviceId is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be in YYYY-MM-DD format'),
});

export type AvailabilityQueryInput = z.infer<typeof AvailabilityQuerySchema>;

// ---------------------------------------------------------------------------
// Admin Query & Mutation Schemas
// ---------------------------------------------------------------------------

export const AdminAppointmentQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  status: z.nativeEnum(AppointmentStatus).optional(),
  serviceId: z.string().optional(),
  assignedDoctorId: z.string().optional(),
  dateFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  dateTo: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  sortBy: z
    .enum(['dateTime', 'appointmentNumber', 'name', 'createdAt', 'status'])
    .default('dateTime'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type AdminAppointmentQueryInput = z.infer<typeof AdminAppointmentQuerySchema>;

export const UpdateAppointmentStatusSchema = z.object({
  status: z.nativeEnum(AppointmentStatus),
  reason: z.string().max(250, 'Reason cannot exceed 250 characters').optional(),
  expectedUpdatedAt: z.string().optional(), // For Optimistic Concurrency Control
});

export type UpdateAppointmentStatusInput = z.infer<typeof UpdateAppointmentStatusSchema>;

export const UpdateAppointmentDetailsSchema = z.object({
  assignedDoctorId: z.string().nullable().optional(),
  notes: z.string().max(1000, 'Notes cannot exceed 1000 characters').nullable().optional(),
  expectedUpdatedAt: z.string().optional(), // For Optimistic Concurrency Control
});

export type UpdateAppointmentDetailsInput = z.infer<typeof UpdateAppointmentDetailsSchema>;

export const BulkAppointmentStatusSchema = z.object({
  appointmentIds: z.array(z.string().min(1)).min(1, 'At least one appointment ID is required'),
  status: z.enum([AppointmentStatus.CONFIRMED, AppointmentStatus.CANCELLED]),
  reason: z.string().max(250).optional(),
});

export type BulkAppointmentStatusInput = z.infer<typeof BulkAppointmentStatusSchema>;
