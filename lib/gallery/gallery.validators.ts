import { z } from 'zod';
import { isAllowedImageUrl, optionalImageUrlSchema } from '@lib/validation/image-url';

export const AdminGalleryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  category: z.string().optional(),
  isActive: z.enum(['true', 'false']).optional(),
  sortBy: z.enum(['displayOrder', 'title', 'category', 'createdAt']).default('displayOrder'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type AdminGalleryQueryInput = z.infer<typeof AdminGalleryQuerySchema>;

export const CreateGalleryItemSchema = z.object({
  title: z
    .string()
    .min(2, 'Title must be at least 2 characters')
    .max(100, 'Title cannot exceed 100 characters')
    .trim(),
  category: z
    .string()
    .min(2, 'Category must be at least 2 characters')
    .max(50, 'Category cannot exceed 50 characters')
    .default('General'),
  imageUrl: z
    .string()
    .min(1, 'Main image URL is required')
    .max(500, 'Image URL cannot exceed 500 characters')
    .refine(isAllowedImageUrl, 'Image URL must be an https:// URL or a /images/ path'),
  beforeUrl: optionalImageUrlSchema,
  caption: z
    .string()
    .max(1000, 'Caption cannot exceed 1000 characters')
    .optional()
    .nullable()
    .or(z.literal('')),
  altText: z
    .string()
    .min(3, 'SEO Alt Text must be at least 3 characters for accessibility')
    .max(150, 'Alt Text cannot exceed 150 characters')
    .trim(),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export type CreateGalleryItemInput = z.infer<typeof CreateGalleryItemSchema>;

export const UpdateGalleryItemSchema = CreateGalleryItemSchema.partial();

export type UpdateGalleryItemInput = z.infer<typeof UpdateGalleryItemSchema>;

export const BulkGalleryActiveSchema = z.object({
  itemIds: z.array(z.string().min(1)).min(1, 'At least one gallery item ID is required'),
  isActive: z.boolean(),
});

export type BulkGalleryActiveInput = z.infer<typeof BulkGalleryActiveSchema>;

export const ReorderGallerySchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        displayOrder: z.number().int().min(0),
      }),
    )
    .min(1, 'At least one item is required for reordering'),
});

export type ReorderGalleryInput = z.infer<typeof ReorderGallerySchema>;
