import { z } from 'zod';
import { Role } from '@prisma/client';
import { optionalImageUrlSchema } from '@lib/validation/image-url';

export const AdminDoctorQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  isActive: z.enum(['true', 'false']).optional(),
  role: z.nativeEnum(Role).optional(),
  sortBy: z
    .enum(['displayOrder', 'name', 'yearsOfExperience', 'createdAt'])
    .default('displayOrder'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type AdminDoctorQueryInput = z.infer<typeof AdminDoctorQuerySchema>;

export const CreateDoctorSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be 80 characters or fewer')
    .trim(),
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password cannot exceed 100 characters'),
  role: z.enum([Role.DOCTOR, Role.ADMIN]).default(Role.DOCTOR),
  specialty: z.string().max(100).optional().or(z.literal('')),
  qualifications: z.string().max(200).optional().or(z.literal('')),
  yearsOfExperience: z.coerce
    .number()
    .int('Years of experience must be a whole number')
    .min(0, 'Years of experience cannot be negative')
    .max(70, 'Years of experience cannot exceed 70')
    .optional()
    .nullable(),
  bio: z.string().max(2000, 'Bio cannot exceed 2000 characters').optional().or(z.literal('')),
  image: optionalImageUrlSchema,
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export type CreateDoctorInput = z.infer<typeof CreateDoctorSchema>;

export const UpdateDoctorSchema = CreateDoctorSchema.extend({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100)
    .optional()
    .or(z.literal('')),
}).partial();

export type UpdateDoctorInput = z.infer<typeof UpdateDoctorSchema>;

export const BulkDoctorActiveSchema = z.object({
  doctorIds: z.array(z.string().min(1)).min(1, 'At least one doctor ID is required'),
  isActive: z.boolean(),
});

export type BulkDoctorActiveInput = z.infer<typeof BulkDoctorActiveSchema>;

export const ReorderDoctorsSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        displayOrder: z.number().int().min(0),
      }),
    )
    .min(1, 'At least one item is required for reordering'),
});

export type ReorderDoctorsInput = z.infer<typeof ReorderDoctorsSchema>;
