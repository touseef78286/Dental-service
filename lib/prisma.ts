import { PrismaClient } from '@prisma/client';

// ---------------------------------------------------------------------------
// Prisma Client Singleton
//
// Next.js hot-reload creates new module instances in development, which would
// create multiple PrismaClient connections and exhaust the connection pool.
// The global singleton pattern prevents this.
//
// In production (serverless): the module-level `prisma` export is cached by
// Node.js module system per function lifetime. The global is not needed there,
// but assigning it is harmless and ensures consistency.
//
// Supabase + PgBouncer (transaction mode) requires:
//   - connection_limit=1  in DATABASE_URL → set per environment in .env
//   - pool_timeout=20     in DATABASE_URL → graceful timeout for queued requests
// ---------------------------------------------------------------------------

const globalForPrisma = global as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? [
            { level: 'warn', emit: 'stdout' },
            { level: 'error', emit: 'stdout' },
          ]
        : [{ level: 'error', emit: 'stdout' }],
  });

// Cache across hot-reloads in all environments to prevent connection leaks
globalForPrisma.prisma = prisma;
