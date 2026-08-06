import { Prisma } from '@prisma/client';
import { prisma } from '@lib/prisma';
import { hashPassword } from '@lib/auth/password';
import { revalidateTag } from 'next/cache';
import { PUBLIC_CONTENT_TAGS } from '@lib/public/public-content.service';
import { ConflictError, NotFoundError } from '@lib/middleware/api-error-handler';
import {
  findAdminDoctors,
  findDoctorById,
  findDoctorByEmail,
  countDoctorAppointments,
  createDoctorTx,
  updateDoctorTx,
  deleteDoctorTx,
  bulkUpdateDoctorActiveTx,
  reorderDoctorsTx,
} from './doctor.repository';
import {
  AdminDoctorQueryInput,
  CreateDoctorInput,
  UpdateDoctorInput,
  BulkDoctorActiveInput,
  ReorderDoctorsInput,
} from './doctor.validators';
import { defaultStorageProvider } from '@lib/storage/storage-provider';

export async function getAdminDoctorsList(queryInput: AdminDoctorQueryInput) {
  const result = await findAdminDoctors(queryInput);
  result.items = result.items.map((item) => ({
    ...item,
    image: item.image ? defaultStorageProvider.getPublicUrl(item.image) : null,
  }));
  return result;
}

export async function getDoctorDetails(id: string) {
  const doctor = await findDoctorById(id);
  if (!doctor) {
    throw new NotFoundError('Doctor / Staff user profile not found.');
  }
  return doctor;
}

export async function createNewDoctor(
  input: CreateDoctorInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const existing = await findDoctorByEmail(input.email);
  if (existing) {
    throw new ConflictError(`A staff account with the email "${input.email}" already exists.`);
  }

  const passwordHash = await hashPassword(input.password);

  const created = await prisma.$transaction(async (tx) => {
    return createDoctorTx(
      tx,
      {
        name: input.name,
        email: input.email,
        passwordHash,
        role: input.role,
        isActive: input.isActive,
      },
      {
        specialty: input.specialty || null,
        qualifications: input.qualifications || null,
        yearsOfExperience: input.yearsOfExperience ?? null,
        bio: input.bio || null,
        image: input.image || null,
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

  revalidateTag(PUBLIC_CONTENT_TAGS.doctors);
  return created;
}

export async function updateExistingDoctor(
  id: string,
  input: UpdateDoctorInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const existing = await findDoctorById(id);
  if (!existing) {
    throw new NotFoundError('Doctor / Staff user profile not found.');
  }

  if (input.email && input.email !== existing.email) {
    const emailConflict = await findDoctorByEmail(input.email);
    if (emailConflict && emailConflict.id !== id) {
      throw new ConflictError(`A staff account with the email "${input.email}" already exists.`);
    }
  }

  const userDataToUpdate: Prisma.UserUpdateInput = {};
  if (input.name !== undefined) userDataToUpdate.name = input.name;
  if (input.email !== undefined) userDataToUpdate.email = input.email;
  if (input.role !== undefined) userDataToUpdate.role = input.role;
  if (input.isActive !== undefined) userDataToUpdate.isActive = input.isActive;
  if (input.password && input.password.trim() !== '') {
    userDataToUpdate.passwordHash = await hashPassword(input.password);
  }

  const updated = await prisma.$transaction(async (tx) => {
    return updateDoctorTx(
      tx,
      id,
      userDataToUpdate,
      {
        specialty: input.specialty,
        qualifications: input.qualifications,
        yearsOfExperience: input.yearsOfExperience,
        bio: input.bio,
        image: input.image,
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

  revalidateTag(PUBLIC_CONTENT_TAGS.doctors);
  return updated;
}

export async function removeDoctor(
  id: string,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const doctor = await findDoctorById(id);
  if (!doctor) {
    throw new NotFoundError('Doctor / Staff profile not found.');
  }

  const aptCount = await countDoctorAppointments(id);
  if (aptCount > 0) {
    throw new ConflictError(
      `Cannot delete doctor account for "${doctor.name}" because they are assigned to ${aptCount} appointment(s). You can deactivate (soft disable) their account instead to preserve appointment history.`,
    );
  }

  const deleted = await prisma.$transaction(async (tx) => {
    return deleteDoctorTx(tx, id, doctor.email, {
      userId: session.id,
      email: session.email,
      ipAddress,
      userAgent,
    });
  });

  revalidateTag(PUBLIC_CONTENT_TAGS.doctors);
  return deleted;
}

export async function bulkToggleDoctorActive(
  input: BulkDoctorActiveInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const result = await prisma.$transaction(async (tx) => {
    return bulkUpdateDoctorActiveTx(tx, input.doctorIds, input.isActive, {
      userId: session.id,
      email: session.email,
      ipAddress,
      userAgent,
    });
  });

  revalidateTag(PUBLIC_CONTENT_TAGS.doctors);
  return result;
}

export async function reorderDoctorList(
  input: ReorderDoctorsInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const result = await prisma.$transaction(async (tx) => {
    return reorderDoctorsTx(tx, input.items, {
      userId: session.id,
      email: session.email,
      ipAddress,
      userAgent,
    });
  });

  revalidateTag(PUBLIC_CONTENT_TAGS.doctors);
  return result;
}
