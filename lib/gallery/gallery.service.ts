import { Prisma } from '@prisma/client';
import { prisma } from '@lib/prisma';
import { revalidateTag } from 'next/cache';
import { PUBLIC_CONTENT_TAGS } from '@lib/public/public-content.service';
import { NotFoundError } from '@lib/middleware/api-error-handler';
import {
  findAdminGalleryItems,
  findGalleryItemById,
  createGalleryItemTx,
  updateGalleryItemTx,
  deleteGalleryItemTx,
  bulkUpdateGalleryActiveTx,
  reorderGalleryTx,
} from './gallery.repository';
import {
  AdminGalleryQueryInput,
  CreateGalleryItemInput,
  UpdateGalleryItemInput,
  BulkGalleryActiveInput,
  ReorderGalleryInput,
} from './gallery.validators';
import { defaultStorageProvider } from '@lib/storage/storage-provider';

export async function getAdminGalleryList(queryInput: AdminGalleryQueryInput) {
  const result = await findAdminGalleryItems(queryInput);
  result.items = result.items.map((item) => ({
    ...item,
    imageUrl: defaultStorageProvider.getPublicUrl(item.imageUrl),
    beforeUrl: item.beforeUrl ? defaultStorageProvider.getPublicUrl(item.beforeUrl) : null,
  }));
  return result;
}

export async function getGalleryItemDetails(id: string) {
  const item = await findGalleryItemById(id);
  if (!item) {
    throw new NotFoundError('Gallery item not found.');
  }
  return {
    ...item,
    imageUrl: defaultStorageProvider.getPublicUrl(item.imageUrl),
    beforeUrl: item.beforeUrl ? defaultStorageProvider.getPublicUrl(item.beforeUrl) : null,
  };
}

export async function createNewGalleryItem(
  input: CreateGalleryItemInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const created = await prisma.$transaction(async (tx) => {
    return createGalleryItemTx(
      tx,
      {
        title: input.title,
        category: input.category,
        imageUrl: input.imageUrl,
        beforeUrl: input.beforeUrl || null,
        caption: input.caption || null,
        altText: input.altText,
        displayOrder: input.displayOrder,
        isActive: input.isActive,
      },
      {
        userId: session.id,
        email: session.email,
        ipAddress,
        userAgent,
      },
    );
  });

  revalidateTag(PUBLIC_CONTENT_TAGS.gallery);
  return created;
}

export async function updateExistingGalleryItem(
  id: string,
  input: UpdateGalleryItemInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const existing = await findGalleryItemById(id);
  if (!existing) {
    throw new NotFoundError('Gallery item not found.');
  }

  const dataToUpdate: Prisma.GalleryItemUpdateInput = {};
  if (input.title !== undefined) dataToUpdate.title = input.title;
  if (input.category !== undefined) dataToUpdate.category = input.category;
  if (input.imageUrl !== undefined) dataToUpdate.imageUrl = input.imageUrl;
  if (input.beforeUrl !== undefined) dataToUpdate.beforeUrl = input.beforeUrl || null;
  if (input.caption !== undefined) dataToUpdate.caption = input.caption || null;
  if (input.altText !== undefined) dataToUpdate.altText = input.altText;
  if (input.displayOrder !== undefined) dataToUpdate.displayOrder = input.displayOrder;
  if (input.isActive !== undefined) dataToUpdate.isActive = input.isActive;

  const updated = await prisma.$transaction(async (tx) => {
    return updateGalleryItemTx(tx, id, dataToUpdate, {
      userId: session.id,
      email: session.email,
      ipAddress,
      userAgent,
    });
  });

  revalidateTag(PUBLIC_CONTENT_TAGS.gallery);
  return updated;
}

export async function removeGalleryItem(
  id: string,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const item = await findGalleryItemById(id);
  if (!item) {
    throw new NotFoundError('Gallery item not found.');
  }

  const deleted = await prisma.$transaction(async (tx) => {
    return deleteGalleryItemTx(tx, id, item.title, {
      userId: session.id,
      email: session.email,
      ipAddress,
      userAgent,
    });
  });

  revalidateTag(PUBLIC_CONTENT_TAGS.gallery);
  return deleted;
}

export async function bulkToggleGalleryActive(
  input: BulkGalleryActiveInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const result = await prisma.$transaction(async (tx) => {
    return bulkUpdateGalleryActiveTx(tx, input.itemIds, input.isActive, {
      userId: session.id,
      email: session.email,
      ipAddress,
      userAgent,
    });
  });

  revalidateTag(PUBLIC_CONTENT_TAGS.gallery);
  return result;
}

export async function reorderGalleryList(
  input: ReorderGalleryInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const result = await prisma.$transaction(async (tx) => {
    return reorderGalleryTx(tx, input.items, {
      userId: session.id,
      email: session.email,
      ipAddress,
      userAgent,
    });
  });

  revalidateTag(PUBLIC_CONTENT_TAGS.gallery);
  return result;
}
