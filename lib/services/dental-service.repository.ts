import { type Prisma } from '@prisma/client';
import { prisma } from '@lib/prisma';
import { AdminServiceQueryInput } from './dental-service.validators';

export interface AdminServiceListResult {
  items: Array<{
    id: string;
    slug: string;
    name: string;
    description: string;
    duration: number;
    price: number | null;
    displayOrder: number;
    image: string | null;
    isActive: boolean;
    appointmentCount: number;
    createdAt: Date;
    updatedAt: Date;
  }>;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function findServiceById(id: string) {
  return prisma.dentalService.findUnique({
    where: { id },
    include: {
      _count: {
        select: { appointments: true },
      },
    },
  });
}

export async function findServiceBySlug(slug: string) {
  return prisma.dentalService.findUnique({
    where: { slug },
    select: { id: true, slug: true },
  });
}

export async function countServiceAppointments(serviceId: string): Promise<number> {
  return prisma.appointment.count({
    where: { serviceId },
  });
}

export async function findAdminServices(
  query: AdminServiceQueryInput,
): Promise<AdminServiceListResult> {
  const where: Prisma.DentalServiceWhereInput = {};

  if (query.search && query.search.trim()) {
    const s = query.search.trim();
    where.OR = [
      { name: { contains: s, mode: 'insensitive' } },
      { slug: { contains: s, mode: 'insensitive' } },
      { description: { contains: s, mode: 'insensitive' } },
    ];
  }

  if (query.isActive !== undefined) {
    where.isActive = query.isActive === 'true';
  }

  const orderBy: Prisma.DentalServiceOrderByWithRelationInput = {
    [query.sortBy]: query.sortOrder,
  };

  const skip = (query.page - 1) * query.pageSize;

  const [rawItems, total] = await Promise.all([
    prisma.dentalService.findMany({
      where,
      orderBy,
      skip,
      take: query.pageSize,
      include: {
        _count: { select: { appointments: true } },
      },
    }),
    prisma.dentalService.count({ where }),
  ]);

  const items = rawItems.map((svc) => ({
    id: svc.id,
    slug: svc.slug,
    name: svc.name,
    description: svc.description,
    duration: svc.duration,
    price: svc.price ? Number(svc.price) : null,
    displayOrder: svc.displayOrder,
    image: svc.image,
    isActive: svc.isActive,
    appointmentCount: svc._count.appointments,
    createdAt: svc.createdAt,
    updatedAt: svc.updatedAt,
  }));

  const totalPages = Math.ceil(total / query.pageSize) || 1;

  return {
    items,
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages,
  };
}

export async function createServiceTx(
  tx: Prisma.TransactionClient,
  data: Prisma.DentalServiceCreateInput,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const created = await tx.dentalService.create({ data });

  await tx.auditLog.create({
    data: {
      action: `SERVICE_CREATE_${created.slug}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return created;
}

export async function updateServiceTx(
  tx: Prisma.TransactionClient,
  id: string,
  data: Prisma.DentalServiceUpdateInput,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const updated = await tx.dentalService.update({
    where: { id },
    data,
  });

  await tx.auditLog.create({
    data: {
      action: `SERVICE_UPDATE_${updated.slug}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return updated;
}

export async function deleteServiceTx(
  tx: Prisma.TransactionClient,
  id: string,
  slug: string,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const deleted = await tx.dentalService.delete({
    where: { id },
  });

  await tx.auditLog.create({
    data: {
      action: `SERVICE_DELETE_${slug}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return deleted;
}

export async function bulkUpdateServiceActiveTx(
  tx: Prisma.TransactionClient,
  serviceIds: string[],
  isActive: boolean,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const res = await tx.dentalService.updateMany({
    where: { id: { in: serviceIds } },
    data: { isActive },
  });

  await tx.auditLog.create({
    data: {
      action: `SERVICE_BULK_ACTIVE_${isActive ? 'ENABLE' : 'DISABLE'}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return res;
}

export async function reorderServicesTx(
  tx: Prisma.TransactionClient,
  items: Array<{ id: string; displayOrder: number }>,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  for (const item of items) {
    await tx.dentalService.update({
      where: { id: item.id },
      data: { displayOrder: item.displayOrder },
    });
  }

  await tx.auditLog.create({
    data: {
      action: 'SERVICE_REORDER',
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });
}
