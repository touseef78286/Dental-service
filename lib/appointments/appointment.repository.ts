import { type Prisma, AppointmentStatus, Role } from '@prisma/client';
import { prisma } from '@lib/prisma';
import { pktDateToUtcBounds } from '@utils/datetime';
import { AdminAppointmentQueryInput } from './appointment.validators';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CreateAppointmentData {
  appointmentNumber: string;
  name: string;
  email: string;
  phone: string;
  serviceId: string;
  dateTime: Date;
  notes?: string;
}

export interface AdminAppointmentListResult {
  items: Array<{
    id: string;
    appointmentNumber: string;
    name: string;
    email: string;
    phone: string;
    serviceId: string;
    serviceName: string;
    assignedDoctorId: string | null;
    assignedDoctorName: string | null;
    dateTime: Date;
    status: AppointmentStatus;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
  }>;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ---------------------------------------------------------------------------
// Sequence — concurrency-safe appointment number generation
// ---------------------------------------------------------------------------

export async function nextSequenceForYear(
  tx: Prisma.TransactionClient,
  year: number,
): Promise<number> {
  const rows = await tx.$queryRaw<Array<{ lastSeq: number | bigint }>>`
    INSERT INTO "AppointmentSequence" (year, "lastSeq")
    VALUES (${year}, 1)
    ON CONFLICT (year) DO UPDATE
      SET "lastSeq" = "AppointmentSequence"."lastSeq" + 1
    RETURNING "lastSeq"
  `;

  if (!rows.length) {
    throw new Error('Failed to generate appointment sequence number.');
  }

  return Number(rows[0].lastSeq);
}

// ---------------------------------------------------------------------------
// Service lookup
// ---------------------------------------------------------------------------

export async function findActiveService(serviceId: string) {
  return prisma.dentalService.findFirst({
    where: { id: serviceId, isActive: true },
    select: { id: true, name: true, duration: true },
  });
}

export async function findAllActiveServices() {
  return prisma.dentalService.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: 'asc' },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      duration: true,
      price: true,
      image: true,
    },
  });
}

export async function findAllDoctors() {
  return prisma.user.findMany({
    where: {
      isActive: true,
      role: { in: [Role.DOCTOR, Role.ADMIN] },
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
    orderBy: { name: 'asc' },
  });
}

// ---------------------------------------------------------------------------
// Double-booking guard
// ---------------------------------------------------------------------------

export async function findConflictingAppointment(
  tx: Prisma.TransactionClient,
  serviceId: string,
  dateTime: Date,
) {
  return tx.appointment.findFirst({
    where: {
      serviceId,
      dateTime,
      status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
    },
    select: { id: true, appointmentNumber: true },
  });
}

// ---------------------------------------------------------------------------
// Create
// ---------------------------------------------------------------------------

export async function createAppointment(tx: Prisma.TransactionClient, data: CreateAppointmentData) {
  return tx.appointment.create({
    data: {
      appointmentNumber: data.appointmentNumber,
      name: data.name,
      email: data.email,
      phone: data.phone,
      serviceId: data.serviceId,
      dateTime: data.dateTime,
      notes: data.notes,
    },
    select: {
      id: true,
      appointmentNumber: true,
      name: true,
      dateTime: true,
      status: true,
    },
  });
}

// ---------------------------------------------------------------------------
// Availability query
// ---------------------------------------------------------------------------

export async function findAppointmentsByServiceAndDate(
  serviceId: string,
  dateStart: Date,
  dateEnd: Date,
) {
  return prisma.appointment.findMany({
    where: {
      serviceId,
      dateTime: { gte: dateStart, lt: dateEnd },
      status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
    },
    select: { dateTime: true },
  });
}

// ---------------------------------------------------------------------------
// Admin Queries & Operations (Strictly Database Layer Only)
// ---------------------------------------------------------------------------

export async function findAppointmentById(id: string) {
  return prisma.appointment.findUnique({
    where: { id },
    include: {
      service: {
        select: { id: true, name: true, duration: true, price: true },
      },
      assignedTo: {
        select: { id: true, name: true, email: true, role: true },
      },
      statusHistory: {
        orderBy: { createdAt: 'desc' },
        include: {
          changedBy: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      },
    },
  });
}

export async function findAdminAppointments(
  query: AdminAppointmentQueryInput,
): Promise<AdminAppointmentListResult> {
  const where: Prisma.AppointmentWhereInput = {};

  if (query.search && query.search.trim()) {
    const s = query.search.trim();
    where.OR = [
      { appointmentNumber: { contains: s, mode: 'insensitive' } },
      { name: { contains: s, mode: 'insensitive' } },
      { email: { contains: s, mode: 'insensitive' } },
      { phone: { contains: s, mode: 'insensitive' } },
    ];
  }

  if (query.status) {
    where.status = query.status;
  }

  if (query.serviceId) {
    where.serviceId = query.serviceId;
  }

  if (query.assignedDoctorId) {
    where.assignedToId = query.assignedDoctorId;
  }

  if (query.dateFrom || query.dateTo) {
    where.dateTime = {};
    if (query.dateFrom) {
      const from = pktDateToUtcBounds(query.dateFrom);
      if (from) where.dateTime.gte = from.gte;
    }
    if (query.dateTo) {
      const to = pktDateToUtcBounds(query.dateTo);
      if (to) where.dateTime.lte = to.lte;
    }
  }

  const orderBy: Prisma.AppointmentOrderByWithRelationInput = {
    [query.sortBy]: query.sortOrder,
  };

  const skip = (query.page - 1) * query.pageSize;

  const [rawItems, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      orderBy,
      skip,
      take: query.pageSize,
      include: {
        service: { select: { name: true } },
        assignedTo: { select: { name: true } },
      },
    }),
    prisma.appointment.count({ where }),
  ]);

  const items = rawItems.map((apt) => ({
    id: apt.id,
    appointmentNumber: apt.appointmentNumber,
    name: apt.name,
    email: apt.email,
    phone: apt.phone,
    serviceId: apt.serviceId,
    serviceName: apt.service.name,
    assignedDoctorId: apt.assignedToId,
    assignedDoctorName: apt.assignedTo?.name || null,
    dateTime: apt.dateTime,
    status: apt.status,
    notes: apt.notes,
    createdAt: apt.createdAt,
    updatedAt: apt.updatedAt,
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

export async function updateAppointmentStatusTx(
  tx: Prisma.TransactionClient,
  params: {
    appointmentId: string;
    fromStatus: AppointmentStatus;
    toStatus: AppointmentStatus;
    changedById: string;
    changedByEmail: string;
    reason?: string;
    ipAddress?: string;
    userAgent?: string;
  },
) {
  const updated = await tx.appointment.update({
    where: { id: params.appointmentId },
    data: { status: params.toStatus },
  });

  await tx.appointmentStatusHistory.create({
    data: {
      appointmentId: params.appointmentId,
      fromStatus: params.fromStatus,
      toStatus: params.toStatus,
      changedById: params.changedById,
      reason: params.reason || null,
    },
  });

  await tx.auditLog.create({
    data: {
      action: `APPOINTMENT_STATUS_CHANGE_${params.toStatus}`,
      userId: params.changedById,
      email: params.changedByEmail,
      ipAddress: params.ipAddress || null,
      userAgent: params.userAgent || null,
    },
  });

  return updated;
}

export async function updateAppointmentDetailsTx(
  tx: Prisma.TransactionClient,
  params: {
    appointmentId: string;
    assignedDoctorId?: string | null;
    notes?: string | null;
    changedById: string;
    changedByEmail: string;
    ipAddress?: string;
    userAgent?: string;
  },
) {
  const dataToUpdate: Prisma.AppointmentUpdateInput = {};
  if (params.assignedDoctorId !== undefined) {
    dataToUpdate.assignedTo = params.assignedDoctorId
      ? { connect: { id: params.assignedDoctorId } }
      : { disconnect: true };
  }
  if (params.notes !== undefined) {
    dataToUpdate.notes = params.notes;
  }

  const updated = await tx.appointment.update({
    where: { id: params.appointmentId },
    data: dataToUpdate,
  });

  await tx.auditLog.create({
    data: {
      action: 'APPOINTMENT_DETAILS_UPDATE',
      userId: params.changedById,
      email: params.changedByEmail,
      ipAddress: params.ipAddress || null,
      userAgent: params.userAgent || null,
    },
  });

  return updated;
}
