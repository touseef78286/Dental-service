import { unstable_cache } from 'next/cache';
import { slugify } from '@lib/services/dental-service.validators';
import {
  type PublicServiceDTO,
  type PublicDoctorDTO,
  type PublicGalleryItemDTO,
  resolvePublicImageUrl,
} from './public-content.dtos';
import {
  listActiveServices,
  listActiveDoctors,
  listActiveGalleryItems,
} from './public-content.repository';

// ---------------------------------------------------------------------------
// Public Content Service (Milestone 6.6, Phase A)
//
// Maps whitelisted repository rows into explicit DTOs and caches the results
// via unstable_cache (single mechanism, see Frozen Specification §7). The
// cached wrappers are the ONLY entry points consumed by server components and
// (later) public API routes — no caller touches the repository directly.
// ---------------------------------------------------------------------------

/** Shared revalidation interval (seconds). API Cache-Control mirrors this. */
export const PUBLIC_CONTENT_REVALIDATE = 300;

/** Cache tags used for revalidateTag() invalidation on admin mutations. */
export const PUBLIC_CONTENT_TAGS = {
  services: 'public:services',
  doctors: 'public:doctors',
  gallery: 'public:gallery',
} as const;

/**
 * Derives deterministic public slugs with collision suffixes.
 * doctors: slugify(name); gallery: slugify(title).
 * On collision, appends "-2", "-3", … preserving stability across re-renders.
 */
function deriveUniqueSlugs(sources: string[]): string[] {
  const used = new Map<string, number>();
  return sources.map((source) => {
    const base = slugify(source) || 'item';
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  });
}

function mapService(row: {
  slug: string;
  name: string;
  description: string;
  duration: number;
  price: { toString(): string } | null;
  displayOrder: number;
  image: string | null;
}): PublicServiceDTO {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    duration: row.duration,
    price: row.price === null ? null : Number(row.price),
    displayOrder: row.displayOrder,
    image: resolvePublicImageUrl(row.image),
  };
}

function mapDoctor(
  row: {
    name: string;
    doctorProfile: {
      specialty: string | null;
      bio: string | null;
      qualifications: string | null;
      yearsOfExperience: number | null;
      image: string | null;
      displayOrder: number;
    } | null;
  },
  slug: string,
): PublicDoctorDTO {
  const profile = row.doctorProfile;
  return {
    slug,
    name: row.name,
    specialty: profile?.specialty ?? null,
    bio: profile?.bio ?? null,
    qualifications: profile?.qualifications ?? null,
    yearsOfExperience: profile?.yearsOfExperience ?? null,
    image: resolvePublicImageUrl(profile?.image ?? null),
    displayOrder: profile?.displayOrder ?? 0,
  };
}

function mapGalleryItem(
  row: {
    title: string;
    category: string;
    imageUrl: string;
    beforeUrl: string | null;
    caption: string | null;
    altText: string;
    displayOrder: number;
  },
  slug: string,
): PublicGalleryItemDTO | null {
  const imageUrl = resolvePublicImageUrl(row.imageUrl);
  if (!imageUrl) return null; // invalid main image → filter the item out
  return {
    slug,
    title: row.title,
    category: row.category,
    imageUrl,
    beforeUrl: resolvePublicImageUrl(row.beforeUrl),
    caption: row.caption,
    altText: row.altText,
    displayOrder: row.displayOrder,
  };
}

async function fetchServices(): Promise<PublicServiceDTO[]> {
  const rows = await listActiveServices();
  return rows.map(mapService);
}

async function fetchDoctors(): Promise<PublicDoctorDTO[]> {
  const rows = await listActiveDoctors();
  const slugs = deriveUniqueSlugs(rows.map((row) => row.name));
  return rows.map((row, index) => mapDoctor(row, slugs[index]));
}

async function fetchGalleryItems(): Promise<PublicGalleryItemDTO[]> {
  const rows = await listActiveGalleryItems();
  const slugs = deriveUniqueSlugs(rows.map((row) => row.title));
  return rows
    .map((row, index) => mapGalleryItem(row, slugs[index]))
    .filter((item): item is PublicGalleryItemDTO => item !== null);
}

/**
 * Cached public readers. One DB hit per content type per TTL across the whole
 * app. Server components and API routes share these same cached functions.
 */
export const getActiveServices = unstable_cache(fetchServices, ['public', 'services'], {
  revalidate: PUBLIC_CONTENT_REVALIDATE,
  tags: [PUBLIC_CONTENT_TAGS.services],
});

export const getActiveDoctors = unstable_cache(fetchDoctors, ['public', 'doctors'], {
  revalidate: PUBLIC_CONTENT_REVALIDATE,
  tags: [PUBLIC_CONTENT_TAGS.doctors],
});

export const getActiveGalleryItems = unstable_cache(fetchGalleryItems, ['public', 'gallery'], {
  revalidate: PUBLIC_CONTENT_REVALIDATE,
  tags: [PUBLIC_CONTENT_TAGS.gallery],
});
