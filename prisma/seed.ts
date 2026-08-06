/**
 * Prisma seed file — idempotent production data.
 * Run with: npx prisma db seed
 *
 * Seeds (in order):
 * 1. ClinicSettings  — single source of truth for business hours (DEC-009)
 * 2. DentalService   — 6 services matching the /services page (displayOrder 1–6)
 * 3. Admin User      — application-level identity; credentials from env vars only
 *
 * All operations use upsert — safe to run multiple times without duplicates.
 *
 * Admin authentication is managed by Supabase Auth (auth.users).
 * This file only seeds the public.User record for application-level role tracking.
 * After seeding, create the matching Supabase Auth account via the Supabase
 * Dashboard → Authentication → Users → Invite user.
 */

import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// Guard: require mandatory env vars before touching the database
// ---------------------------------------------------------------------------
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `[seed] Missing required environment variable: ${name}\n` +
        `       Set it in .env before running npx prisma db seed.`,
    );
  }
  return value;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  console.log('\n──────────────────────────────────────────');
  console.log('  Anas Dental Services — Database Seed');
  console.log('──────────────────────────────────────────\n');

  // ── 1. ClinicSettings ────────────────────────────────────────────────────
  // Singleton row. update:{} means: don't overwrite if already customised.
  const settings = await prisma.clinicSettings.upsert({
    where: { id: 'default' },
    update: {}, // Never overwrite — admin may have changed hours via dashboard
    create: {
      id: 'default',
      openTime: '09:00',
      closeTime: '19:00',
      slotDuration: 30,
      workingDays: '[1,2,3,4,5,6]', // Mon–Sat  (0=Sun … 6=Sat)
    },
  });

  console.log('✓ ClinicSettings');
  console.log(`  openTime    : ${settings.openTime}`);
  console.log(`  closeTime   : ${settings.closeTime}`);
  console.log(`  slotDuration: ${settings.slotDuration} min`);
  console.log(`  workingDays : Mon–Sat (JSON: ${settings.workingDays})\n`);

  // ── 2. DentalService ─────────────────────────────────────────────────────
  // Matches the six services displayed on the /services page.
  // update:{} includes all editable fields so re-seeding keeps data fresh.
  type ServiceSeed = {
    slug: string;
    name: string;
    description: string;
    duration: number;
    displayOrder: number;
  };

  const services: ServiceSeed[] = [
    {
      slug: 'family-dentistry',
      name: 'Family Dentistry',
      description: 'Routine care and comfortable treatment for every member of the family.',
      duration: 45,
      displayOrder: 1,
    },
    {
      slug: 'cosmetic-dentistry',
      name: 'Cosmetic Dentistry',
      description: 'Smile refinement services designed to enhance confidence and visual appeal.',
      duration: 60,
      displayOrder: 2,
    },
    {
      slug: 'preventive-care',
      name: 'Preventive Care',
      description: 'Proactive treatments that keep your teeth healthy and prevent future concerns.',
      duration: 30,
      displayOrder: 3,
    },
    {
      slug: 'restorative-dentistry',
      name: 'Restorative Dentistry',
      description: 'Repair, rebuild, and restore damaged or missing teeth with precision care.',
      duration: 60,
      displayOrder: 4,
    },
    {
      slug: 'emergency-care',
      name: 'Emergency Care',
      description: 'Prompt support for urgent dental needs and unexpected discomfort.',
      duration: 30,
      displayOrder: 5,
    },
    {
      slug: 'oral-hygiene',
      name: 'Oral Hygiene',
      description: 'Detailed cleaning and preventive guidance for lasting oral health.',
      duration: 30,
      displayOrder: 6,
    },
  ];

  console.log('✓ DentalService');
  for (const svc of services) {
    await prisma.dentalService.upsert({
      where: { slug: svc.slug },
      update: {
        name: svc.name,
        description: svc.description,
        duration: svc.duration,
        displayOrder: svc.displayOrder,
        isActive: true,
      },
      create: {
        slug: svc.slug,
        name: svc.name,
        description: svc.description,
        duration: svc.duration,
        displayOrder: svc.displayOrder,
        isActive: true,
      },
    });
    console.log(`  [${svc.displayOrder}] ${svc.name} (${svc.duration} min) — slug: ${svc.slug}`);
  }
  console.log();

  // ── 3. Admin User ─────────────────────────────────────────────────────────
  // Native JWT authentication is used. Admin credentials come EXCLUSIVELY
  // from environment variables and are securely hashed using bcrypt.
  const adminEmail = requireEnv('ADMIN_EMAIL');
  const adminPassword = requireEnv('ADMIN_PASSWORD');
  const adminName = process.env.ADMIN_NAME ?? 'Admin';

  const bcrypt = await import('bcryptjs');
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: Role.ADMIN,
      isActive: true,
      name: adminName,
      passwordHash,
    },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash,
      role: Role.ADMIN,
      isActive: true,
    },
  });

  console.log('✓ Admin User');
  console.log(`  id      : ${admin.id}`);
  console.log(`  email   : ${admin.email}`);
  console.log(`  name    : ${admin.name}`);
  console.log(`  role    : ${admin.role}`);
  console.log(`  isActive: ${admin.isActive}`);
  console.log();
  console.log('──────────────────────────────────────────');
  console.log('  Seed complete. 3 entities upserted.');
  console.log('──────────────────────────────────────────');
  console.log();
}

main()
  .catch((e) => {
    console.error('\n✗ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
