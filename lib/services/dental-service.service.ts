import { Prisma } from '@prisma/client';
import { prisma } from '@lib/prisma';
import { revalidateTag } from 'next/cache';
import { PUBLIC_CONTENT_TAGS } from '@lib/public/public-content.service';
import {
  ConflictError,
  NotFoundError,
  UnprocessableError,
} from '@lib/middleware/api-error-handler';
import {
  findAdminServices,
  findServiceById,
  findServiceBySlug,
  countServiceAppointments,
  createServiceTx,
  updateServiceTx,
  deleteServiceTx,
  bulkUpdateServiceActiveTx,
  reorderServicesTx,
} from './dental-service.repository';
import {
  AdminServiceQueryInput,
  CreateServiceInput,
  UpdateServiceInput,
  BulkServiceActiveInput,
  ReorderServicesInput,
  slugify,
} from './dental-service.validators';

export async function getAdminServicesList(queryInput: AdminServiceQueryInput) {
  return await findAdminServices(queryInput);
}

export async function getServiceDetails(id: string) {
  const service = await findServiceById(id);
  if (!service) {
    throw new NotFoundError('Dental Service not found.');
  }
  // Normalize Prisma Decimal → Number so JSON serializes consistently (list + detail).
  return { ...service, price: service.price !== null ? Number(service.price) : null };
}

export async function createNewService(
  input: CreateServiceInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const slug = input.slug && input.slug.trim() ? input.slug.trim() : slugify(input.name);

  if (!slug) {
    throw new UnprocessableError('Could not generate a valid slug from service name.');
  }

  const existing = await findServiceBySlug(slug);
  if (existing) {
    throw new ConflictError(
      `A service with the slug "${slug}" already exists. Please choose a unique name or slug.`,
    );
  }

  const created = await prisma.$transaction(async (tx) => {
    return createServiceTx(
      tx,
      {
        name: input.name,
        slug,
        description: input.description,
        duration: input.duration,
        price: input.price !== undefined ? input.price : null,
        displayOrder: input.displayOrder,
        image: input.image || null,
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

  revalidateTag(PUBLIC_CONTENT_TAGS.services);
  return created;
}

export async function updateExistingService(
  id: string,
  input: UpdateServiceInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const existing = await findServiceById(id);
  if (!existing) {
    throw new NotFoundError('Dental Service not found.');
  }

  let slug: string | undefined = undefined;
  if (input.slug !== undefined) {
    slug = input.slug.trim() ? input.slug.trim() : slugify(input.name || existing.name);
  } else if (input.name && input.name !== existing.name && !input.slug) {
    slug = slugify(input.name);
  }

  if (slug && slug !== existing.slug) {
    const slugConflict = await findServiceBySlug(slug);
    if (slugConflict && slugConflict.id !== id) {
      throw new ConflictError(`A service with the slug "${slug}" already exists.`);
    }
  }

  const dataToUpdate: Prisma.DentalServiceUpdateInput = {};
  if (input.name !== undefined) dataToUpdate.name = input.name;
  if (slug !== undefined) dataToUpdate.slug = slug;
  if (input.description !== undefined) dataToUpdate.description = input.description;
  if (input.duration !== undefined) dataToUpdate.duration = input.duration;
  if (input.price !== undefined) dataToUpdate.price = input.price;
  if (input.displayOrder !== undefined) dataToUpdate.displayOrder = input.displayOrder;
  if (input.image !== undefined) dataToUpdate.image = input.image;
  if (input.isActive !== undefined) dataToUpdate.isActive = input.isActive;

  const updated = await prisma.$transaction(async (tx) => {
    return updateServiceTx(tx, id, dataToUpdate, {
      userId: session.id,
      email: session.email,
      ipAddress,
      userAgent,
    });
  });

  revalidateTag(PUBLIC_CONTENT_TAGS.services);
  return updated;
}

export async function removeService(
  id: string,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const service = await findServiceById(id);
  if (!service) {
    throw new NotFoundError('Dental Service not found.');
  }

  const aptCount = await countServiceAppointments(id);
  if (aptCount > 0) {
    throw new ConflictError(
      `Cannot delete "${service.name}" because it is referenced by ${aptCount} appointment(s). You can deactivate (soft disable) the service instead to preserve history.`,
    );
  }

  const deleted = await prisma.$transaction(async (tx) => {
    return deleteServiceTx(tx, id, service.slug, {
      userId: session.id,
      email: session.email,
      ipAddress,
      userAgent,
    });
  });

  revalidateTag(PUBLIC_CONTENT_TAGS.services);
  return deleted;
}

export async function bulkToggleServiceActive(
  input: BulkServiceActiveInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const result = await prisma.$transaction(async (tx) => {
    return bulkUpdateServiceActiveTx(tx, input.serviceIds, input.isActive, {
      userId: session.id,
      email: session.email,
      ipAddress,
      userAgent,
    });
  });

  revalidateTag(PUBLIC_CONTENT_TAGS.services);
  return result;
}

export async function reorderServiceList(
  input: ReorderServicesInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const result = await prisma.$transaction(async (tx) => {
    return reorderServicesTx(tx, input.items, {
      userId: session.id,
      email: session.email,
      ipAddress,
      userAgent,
    });
  });

  revalidateTag(PUBLIC_CONTENT_TAGS.services);
  return result;
}
