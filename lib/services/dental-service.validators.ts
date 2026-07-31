import { z } from 'zod';
import { optionalImageUrlSchema } from '@lib/validation/image-url';

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/\-\-+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start
    .replace(/-+$/, ''); // Trim - from end
}

export const AdminServiceQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  isActive: z.enum(['true', 'false']).optional(),
  sortBy: z
    .enum(['displayOrder', 'name', 'price', 'duration', 'createdAt'])
    .default('displayOrder'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type AdminServiceQueryInput = z.infer<typeof AdminServiceQuerySchema>;

export const CreateServiceSchema = z.object({
  name: z
    .string()
    .min(2, 'Service name must be at least 2 characters')
    .max(100, 'Service name must be 100 characters or fewer')
    .trim(),
  slug: z
    .string()
    .min(2, 'Slug must be at least 2 characters')
    .max(100, 'Slug must be 100 characters or fewer')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens')
    .optional()
    .or(z.literal('')),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description must be 2000 characters or fewer')
    .trim(),
  duration: z.coerce
    .number()
    .int('Duration must be a whole number of minutes')
    .min(5, 'Duration must be at least 5 minutes')
    .max(480, 'Duration cannot exceed 480 minutes (8 hours)')
    .default(30),
  price: z.coerce.number().min(0, 'Price cannot be negative').nullable().optional(),
  displayOrder: z.coerce.number().int().min(0).default(0),
  image: optionalImageUrlSchema,
  isActive: z.boolean().default(true),
});

export type CreateServiceInput = z.infer<typeof CreateServiceSchema>;

export const UpdateServiceSchema = CreateServiceSchema.partial();

export type UpdateServiceInput = z.infer<typeof UpdateServiceSchema>;

export const BulkServiceActiveSchema = z.object({
  serviceIds: z.array(z.string().min(1)).min(1, 'At least one service ID is required'),
  isActive: z.boolean(),
});

export type BulkServiceActiveInput = z.infer<typeof BulkServiceActiveSchema>;

export const ReorderServicesSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        displayOrder: z.number().int().min(0),
      }),
    )
    .min(1, 'At least one item is required for reordering'),
});

export type ReorderServicesInput = z.infer<typeof ReorderServicesSchema>;
