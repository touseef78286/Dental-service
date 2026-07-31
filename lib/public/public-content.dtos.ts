// ---------------------------------------------------------------------------
// Public Content DTOs (Milestone 6.6, Phase A)
//
// Explicit whitelisted contracts for public, read-only content. These are the
// ONLY shapes allowed to cross the public boundary. Prisma entities are never
// returned or serialized directly; sensitive fields (passwordHash, email, role,
// isActive, timestamps, audit metadata, internal cuid ids) must never appear.
// ---------------------------------------------------------------------------

export interface PublicServiceDTO {
  slug: string; // existing unique slug (public identifier)
  name: string;
  description: string;
  duration: number; // minutes per appointment slot
  price: number | null; // Decimal → Number
  displayOrder: number;
  image: string | null; // fully-qualified https or root-relative path
}

export interface PublicDoctorDTO {
  slug: string; // deterministic, derived from name at mapping time (never cuid id)
  name: string;
  specialty: string | null;
  bio: string | null;
  qualifications: string | null;
  yearsOfExperience: number | null;
  image: string | null;
  displayOrder: number;
}

export interface PublicGalleryItemDTO {
  slug: string; // deterministic, derived from title at mapping time
  title: string;
  category: string;
  imageUrl: string; // resolved via resolvePublicImageUrl (required, non-null)
  beforeUrl: string | null;
  caption: string | null;
  altText: string;
  displayOrder: number;
}

/**
 * Resolves a stored image path/URL into a public-safe value.
 *
 * Policy (per Frozen Specification §6.3):
 *  - Accepts `https://` URLs only.
 *  - Accepts root-relative paths (e.g. `/images/...`).
 *  - Rejects `http://`, `javascript:`, `data:`, and protocol-relative `//...`.
 *  - Returns `null` for empty/invalid input so callers can omit or filter.
 */
export function resolvePublicImageUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('https://')) return trimmed;
  // Root-relative path, but NOT protocol-relative (`//` is rejected per §6.3).
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  return null;
}
