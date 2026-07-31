import { type Prisma, Role } from '@prisma/client';
import { prisma } from '@lib/prisma';
import { AdminDoctorQueryInput } from './doctor.validators';

export interface AdminDoctorItem {
  id: string; // User ID
  profileId: string | null;
  name: string;
  email: string;
  role: Role;
  specialty: string | null;
  qualifications: string | null;
  yearsOfExperience: number | null;
  bio: string | null;
  image: string | null;
  displayOrder: number;
  isActive: boolean;
  appointmentCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminDoctorListResult {
  items: AdminDoctorItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function findDoctorById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      failedLoginAttempts: true,
      lockedUntil: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
      doctorProfile: true,
      _count: { select: { appointmentsHandled: true } },
    },
  });
}

export async function findDoctorByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true },
  });
}

export async function countDoctorAppointments(userId: string): Promise<number> {
  return prisma.appointment.count({
    where: { assignedToId: userId },
  });
}

export async function findAdminDoctors(
  query: AdminDoctorQueryInput,
): Promise<AdminDoctorListResult> {
  const where: Prisma.UserWhereInput = {
    role: query.role ? query.role : { in: [Role.DOCTOR, Role.ADMIN] },
  };

  if (query.search && query.search.trim()) {
    const s = query.search.trim();
    where.OR = [
      { name: { contains: s, mode: 'insensitive' } },
      { email: { contains: s, mode: 'insensitive' } },
      { doctorProfile: { specialty: { contains: s, mode: 'insensitive' } } },
      { doctorProfile: { qualifications: { contains: s, mode: 'insensitive' } } },
    ];
  }

  if (query.isActive !== undefined) {
    where.isActive = query.isActive === 'true';
  }

  let orderBy: Prisma.UserOrderByWithRelationInput;
  if (query.sortBy === 'yearsOfExperience') {
    orderBy = { doctorProfile: { yearsOfExperience: query.sortOrder } };
  } else if (query.sortBy === 'displayOrder') {
    orderBy = { doctorProfile: { displayOrder: query.sortOrder } };
  } else {
    orderBy = { [query.sortBy]: query.sortOrder };
  }

  const skip = (query.page - 1) * query.pageSize;

  const [rawItems, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy,
      skip,
      take: query.pageSize,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        doctorProfile: {
          select: {
            id: true,
            specialty: true,
            qualifications: true,
            yearsOfExperience: true,
            bio: true,
            image: true,
            displayOrder: true,
          },
        },
        _count: { select: { appointmentsHandled: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const items: AdminDoctorItem[] = rawItems.map((u) => ({
    id: u.id,
    profileId: u.doctorProfile?.id || null,
    name: u.name,
    email: u.email,
    role: u.role,
    specialty: u.doctorProfile?.specialty || null,
    qualifications: u.doctorProfile?.qualifications || null,
    yearsOfExperience: u.doctorProfile?.yearsOfExperience ?? null,
    bio: u.doctorProfile?.bio || null,
    image: u.doctorProfile?.image || null,
    displayOrder: u.doctorProfile?.displayOrder ?? 0,
    isActive: u.isActive,
    appointmentCount: u._count.appointmentsHandled,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  }));

  const totalPages = Math.ceil(total / query.pageSize) || 1;

  return { items, total, page: query.page, pageSize: query.pageSize, totalPages };
}

export const safeUserSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export async function createDoctorTx(
  tx: Prisma.TransactionClient,
  userData: Prisma.UserCreateInput,
  profileData: {
    specialty?: string | null;
    qualifications?: string | null;
    yearsOfExperience?: number | null;
    bio?: string | null;
    image?: string | null;
    displayOrder: number;
    isActive: boolean;
  },
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const createdUser = await tx.user.create({
    data: userData,
    select: safeUserSelect,
  });

  const createdProfile = await tx.doctorProfile.create({
    data: {
      userId: createdUser.id,
      specialty: profileData.specialty || null,
      qualifications: profileData.qualifications || null,
      yearsOfExperience: profileData.yearsOfExperience ?? null,
      bio: profileData.bio || null,
      image: profileData.image || null,
      displayOrder: profileData.displayOrder,
      isActive: profileData.isActive,
    },
  });

  await tx.auditLog.create({
    data: {
      action: `DOCTOR_CREATE_${createdUser.email}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return { user: createdUser, profile: createdProfile };
}

export async function updateDoctorTx(
  tx: Prisma.TransactionClient,
  userId: string,
  userData: Prisma.UserUpdateInput,
  profileData: {
    specialty?: string | null;
    qualifications?: string | null;
    yearsOfExperience?: number | null;
    bio?: string | null;
    image?: string | null;
    displayOrder?: number;
    isActive?: boolean;
  },
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const updatedUser = await tx.user.update({
    where: { id: userId },
    data: userData,
    select: safeUserSelect,
  });

  const updatedProfile = await tx.doctorProfile.upsert({
    where: { userId },
    create: {
      userId,
      specialty: profileData.specialty || null,
      qualifications: profileData.qualifications || null,
      yearsOfExperience: profileData.yearsOfExperience ?? null,
      bio: profileData.bio || null,
      image: profileData.image || null,
      displayOrder: profileData.displayOrder ?? 0,
      isActive: profileData.isActive ?? true,
    },
    update: {
      ...(profileData.specialty !== undefined && { specialty: profileData.specialty }),
      ...(profileData.qualifications !== undefined && {
        qualifications: profileData.qualifications,
      }),
      ...(profileData.yearsOfExperience !== undefined && {
        yearsOfExperience: profileData.yearsOfExperience,
      }),
      ...(profileData.bio !== undefined && { bio: profileData.bio }),
      ...(profileData.image !== undefined && { image: profileData.image }),
      ...(profileData.displayOrder !== undefined && { displayOrder: profileData.displayOrder }),
      ...(profileData.isActive !== undefined && { isActive: profileData.isActive }),
    },
  });

  await tx.auditLog.create({
    data: {
      action: `DOCTOR_UPDATE_${updatedUser.email}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return { user: updatedUser, profile: updatedProfile };
}

export async function deleteDoctorTx(
  tx: Prisma.TransactionClient,
  userId: string,
  email: string,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const deleted = await tx.user.delete({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true },
  });

  await tx.auditLog.create({
    data: {
      action: `DOCTOR_DELETE_${email}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return deleted;
}

export async function bulkUpdateDoctorActiveTx(
  tx: Prisma.TransactionClient,
  doctorIds: string[],
  isActive: boolean,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const [userRes] = await Promise.all([
    tx.user.updateMany({
      where: { id: { in: doctorIds } },
      data: { isActive },
    }),
    tx.doctorProfile.updateMany({
      where: { userId: { in: doctorIds } },
      data: { isActive },
    }),
  ]);

  await tx.auditLog.create({
    data: {
      action: `DOCTOR_BULK_ACTIVE_${isActive ? 'ENABLE' : 'DISABLE'}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return userRes;
}

export async function reorderDoctorsTx(
  tx: Prisma.TransactionClient,
  items: Array<{ id: string; displayOrder: number }>,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  for (const item of items) {
    await tx.doctorProfile.updateMany({
      where: { userId: item.id },
      data: { displayOrder: item.displayOrder },
    });
  }

  await tx.auditLog.create({
    data: {
      action: 'DOCTOR_REORDER',
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });
}
