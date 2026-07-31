import { z } from 'zod';

const HTTPS_URL = /^https:\/\/.+$/i;
const LOCAL_IMAGE = /^\/images\/.+$/;

export function isAllowedImageUrl(value: string): boolean {
  return HTTPS_URL.test(value) || LOCAL_IMAGE.test(value);
}

export const imageUrlSchema = z
  .string()
  .max(500, 'Image URL cannot exceed 500 characters')
  .refine(isAllowedImageUrl, 'Image URL must be an https:// URL or a /images/ path');

export const optionalImageUrlSchema = z
  .union([z.literal(''), imageUrlSchema])
  .optional()
  .nullable();
