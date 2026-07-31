import { z } from 'zod';

// ---------------------------------------------------------------------------
// Public Content Query Validators (Milestone 6.6, Phase A)
//
// Read-only public surface. Query params are strictly whitelisted; no arbitrary
// filtering is accepted. Note: the gallery public API route is deferred until a
// client consumer exists, but the schema is frozen now so the param surface is
// stable and testable.
// ---------------------------------------------------------------------------

export const PublicGalleryQuerySchema = z.object({
  category: z
    .string()
    .trim()
    .min(1, 'category must not be empty')
    .max(50, 'category must be 50 characters or fewer')
    .optional(),
});

export type PublicGalleryQueryInput = z.infer<typeof PublicGalleryQuerySchema>;
