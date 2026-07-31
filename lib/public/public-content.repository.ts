import { type Prisma, Role } from '@prisma/client';
import { prisma } from '@lib/prisma';

// ---------------------------------------------------------------------------
// Public Content Repository (Milestone 6.6, Phase A)
//
// Read-only, whitelisted projections. Only columns required for the public DTOs
// are ever selected — sensitive columns (passwordHash, email, role, isActive,
// timestamps, audit metadata) are never read here.
// ---------------------------------------------------------------------------

const servicePublicSelect = {
  slug: true,
  name: true,
  description: true,
  duration: true,
  price: true,
  displayOrder: true,
  image: true,
} satisfies Prisma.DentalServiceSelect;

const doctorProfilePublicSelect = {
  specialty: true,
  bio: true,
  qualifications: true,
  yearsOfExperience: true,
  image: true,
  displayOrder: true,
} satisfies Prisma.DoctorProfileSelect;

const galleryPublicSelect = {
  title: true,
  category: true,
  imageUrl: true,
  beforeUrl: true,
  caption: true,
  altText: true,
  displayOrder: true,
} satisfies Prisma.GalleryItemSelect;

export async function listActiveServices() {
  return prisma.dentalService.findMany({
    where: { isActive: true },
    select: servicePublicSelect,
    orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
  });
}

export async function listActiveDoctors() {
  return prisma.user.findMany({
    where: {
      role: Role.DOCTOR,
      isActive: true,
      doctorProfile: { is: { isActive: true } },
    },
    select: {
      name: true,
      doctorProfile: {
        select: doctorProfilePublicSelect,
      },
    },
    orderBy: [{ doctorProfile: { displayOrder: 'asc' } }, { name: 'asc' }],
  });
}

export async function listActiveGalleryItems() {
  return prisma.galleryItem.findMany({
    where: { isActive: true },
    select: galleryPublicSelect,
    orderBy: [{ displayOrder: 'asc' }, { title: 'asc' }],
  });
}
