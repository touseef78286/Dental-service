import { type Prisma } from '@prisma/client';
import { prisma } from '@lib/prisma';
import { AdminGalleryQueryInput } from './gallery.validators';

export interface AdminGalleryItemResult {
  items: Array<{
    id: string;
    title: string;
    category: string;
    imageUrl: string;
    beforeUrl: string | null;
    caption: string | null;
    altText: string;
    displayOrder: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }>;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function findGalleryItemById(id: string) {
  return prisma.galleryItem.findUnique({
    where: { id },
  });
}

export async function findAdminGalleryItems(
  query: AdminGalleryQueryInput,
): Promise<AdminGalleryItemResult> {
  const where: Prisma.GalleryItemWhereInput = {};

  if (query.search && query.search.trim()) {
    const s = query.search.trim();
    where.OR = [
      { title: { contains: s, mode: 'insensitive' } },
      { category: { contains: s, mode: 'insensitive' } },
      { caption: { contains: s, mode: 'insensitive' } },
      { altText: { contains: s, mode: 'insensitive' } },
    ];
  }

  if (query.category && query.category.trim()) {
    where.category = query.category.trim();
  }

  if (query.isActive !== undefined) {
    where.isActive = query.isActive === 'true';
  }

  const orderBy: Prisma.GalleryItemOrderByWithRelationInput = {
    [query.sortBy]: query.sortOrder,
  };

  const skip = (query.page - 1) * query.pageSize;

  const [items, total] = await Promise.all([
    prisma.galleryItem.findMany({
      where,
      orderBy,
      skip,
      take: query.pageSize,
    }),
    prisma.galleryItem.count({ where }),
  ]);

  const totalPages = Math.ceil(total / query.pageSize) || 1;

  return { items, total, page: query.page, pageSize: query.pageSize, totalPages };
}

export async function createGalleryItemTx(
  tx: Prisma.TransactionClient,
  data: Prisma.GalleryItemCreateInput,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const created = await tx.galleryItem.create({ data });

  await tx.auditLog.create({
    data: {
      action: `GALLERY_CREATE_${created.title}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return created;
}

export async function updateGalleryItemTx(
  tx: Prisma.TransactionClient,
  id: string,
  data: Prisma.GalleryItemUpdateInput,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const updated = await tx.galleryItem.update({
    where: { id },
    data,
  });

  await tx.auditLog.create({
    data: {
      action: `GALLERY_UPDATE_${updated.title}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return updated;
}

export async function deleteGalleryItemTx(
  tx: Prisma.TransactionClient,
  id: string,
  title: string,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const deleted = await tx.galleryItem.delete({
    where: { id },
  });

  await tx.auditLog.create({
    data: {
      action: `GALLERY_DELETE_${title}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return deleted;
}

export async function bulkUpdateGalleryActiveTx(
  tx: Prisma.TransactionClient,
  itemIds: string[],
  isActive: boolean,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const res = await tx.galleryItem.updateMany({
    where: { id: { in: itemIds } },
    data: { isActive },
  });

  await tx.auditLog.create({
    data: {
      action: `GALLERY_BULK_ACTIVE_${isActive ? 'ENABLE' : 'DISABLE'}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return res;
}

export async function reorderGalleryTx(
  tx: Prisma.TransactionClient,
  items: Array<{ id: string; displayOrder: number }>,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  for (const item of items) {
    await tx.galleryItem.update({
      where: { id: item.id },
      data: { displayOrder: item.displayOrder },
    });
  }

  await tx.auditLog.create({
    data: {
      action: 'GALLERY_REORDER',
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });
}
