import { type Prisma } from '@prisma/client';
import { prisma } from '@lib/prisma';
import { pktDateToUtcBounds } from '@utils/datetime';
import { AdminContactQueryInput } from './contact-message.validators';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AdminContactMessageItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  isRead: boolean;
  readAt: Date | null;
  repliedAt: Date | null;
  assignedToId: string | null;
  assignedToName: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminContactMessageListResult {
  items: AdminContactMessageItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ---------------------------------------------------------------------------
// Queries (Strictly Database Layer Only)
// ---------------------------------------------------------------------------

export interface PublicContactMessageInput {
  name: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message: string;
}

export async function createContactMessage(
  data: PublicContactMessageInput,
): Promise<{ id: string; createdAt: Date }> {
  return prisma.contactMessage.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone ?? null,
      subject: data.subject ?? null,
      message: data.message,
    },
    select: { id: true, createdAt: true },
  });
}

export async function findAdminContactMessages(
  query: AdminContactQueryInput,
): Promise<AdminContactMessageListResult> {
  const where: Prisma.ContactMessageWhereInput = {};

  if (query.search && query.search.trim()) {
    const s = query.search.trim();
    where.OR = [
      { name: { contains: s, mode: 'insensitive' } },
      { email: { contains: s, mode: 'insensitive' } },
      { subject: { contains: s, mode: 'insensitive' } },
    ];
  }

  if (query.isRead !== undefined) {
    where.isRead = query.isRead === 'true';
  }

  if (query.assignedToId) {
    where.assignedToId = query.assignedToId;
  }

  if (query.dateFrom || query.dateTo) {
    where.createdAt = {};
    if (query.dateFrom) {
      const from = pktDateToUtcBounds(query.dateFrom);
      if (from) where.createdAt.gte = from.gte;
    }
    if (query.dateTo) {
      const to = pktDateToUtcBounds(query.dateTo);
      if (to) where.createdAt.lte = to.lte;
    }
  }

  const orderBy: Prisma.ContactMessageOrderByWithRelationInput = {
    [query.sortBy]: query.sortOrder,
  };

  const skip = (query.page - 1) * query.pageSize;

  const [rawItems, total] = await Promise.all([
    prisma.contactMessage.findMany({
      where,
      orderBy,
      skip,
      take: query.pageSize,
      include: {
        assignedTo: { select: { id: true, name: true } },
      },
    }),
    prisma.contactMessage.count({ where }),
  ]);

  const items: AdminContactMessageItem[] = rawItems.map((msg) => ({
    id: msg.id,
    name: msg.name,
    email: msg.email,
    phone: msg.phone,
    subject: msg.subject,
    message: msg.message,
    isRead: msg.isRead,
    readAt: msg.readAt,
    repliedAt: msg.repliedAt,
    assignedToId: msg.assignedToId,
    assignedToName: msg.assignedTo?.name || null,
    createdAt: msg.createdAt,
    updatedAt: msg.updatedAt,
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

export async function findContactMessageById(id: string) {
  return prisma.contactMessage.findUnique({
    where: { id },
    include: {
      assignedTo: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });
}

export async function findActiveStaffById(userId: string) {
  return prisma.user.findFirst({
    where: { id: userId, isActive: true },
    select: { id: true, name: true, email: true, role: true },
  });
}

export async function countUnreadContactMessages(): Promise<number> {
  return prisma.contactMessage.count({ where: { isRead: false } });
}

// ---------------------------------------------------------------------------
// Mutations (Transaction Layer Only)
// ---------------------------------------------------------------------------

export async function updateContactMessageStatusTx(
  tx: Prisma.TransactionClient,
  params: {
    messageId: string;
    data: Prisma.ContactMessageUpdateInput;
    actions: string[];
    auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string };
  },
) {
  const updated = await tx.contactMessage.update({
    where: { id: params.messageId },
    data: params.data,
  });

  for (const action of params.actions) {
    await tx.auditLog.create({
      data: {
        action,
        userId: params.auditData.userId,
        email: params.auditData.email,
        ipAddress: params.auditData.ipAddress || null,
        userAgent: params.auditData.userAgent || null,
      },
    });
  }

  return updated;
}

export async function assignContactMessageTx(
  tx: Prisma.TransactionClient,
  params: {
    messageId: string;
    assignedToId: string | null;
    auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string };
  },
) {
  const updated = await tx.contactMessage.update({
    where: { id: params.messageId },
    data: params.assignedToId
      ? { assignedTo: { connect: { id: params.assignedToId } } }
      : { assignedTo: { disconnect: true } },
  });

  await tx.auditLog.create({
    data: {
      action: 'CONTACT_MESSAGE_ASSIGN',
      userId: params.auditData.userId,
      email: params.auditData.email,
      ipAddress: params.auditData.ipAddress || null,
      userAgent: params.auditData.userAgent || null,
    },
  });

  return updated;
}

export async function deleteContactMessageTx(
  tx: Prisma.TransactionClient,
  params: {
    messageId: string;
    auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string };
  },
) {
  const deleted = await tx.contactMessage.delete({
    where: { id: params.messageId },
  });

  await tx.auditLog.create({
    data: {
      action: 'CONTACT_MESSAGE_DELETE',
      userId: params.auditData.userId,
      email: params.auditData.email,
      ipAddress: params.auditData.ipAddress || null,
      userAgent: params.auditData.userAgent || null,
    },
  });

  return deleted;
}

export async function bulkUpdateContactMessageStatusTx(
  tx: Prisma.TransactionClient,
  params: {
    messageIds: string[];
    operation: 'mark_read' | 'mark_unread' | 'delete';
    auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string };
  },
) {
  if (params.operation === 'delete') {
    const result = await tx.contactMessage.deleteMany({
      where: { id: { in: params.messageIds } },
    });

    await tx.auditLog.create({
      data: {
        action: 'CONTACT_MESSAGE_DELETE',
        userId: params.auditData.userId,
        email: params.auditData.email,
        ipAddress: params.auditData.ipAddress || null,
        userAgent: params.auditData.userAgent || null,
      },
    });

    return { count: result.count, action: 'CONTACT_MESSAGE_DELETE' };
  }

  const isRead = params.operation === 'mark_read';

  const result = await tx.contactMessage.updateMany({
    where: { id: { in: params.messageIds } },
    data: {
      isRead,
      readAt: isRead ? new Date() : null,
    },
  });

  await tx.auditLog.create({
    data: {
      action: 'CONTACT_MESSAGE_READ',
      userId: params.auditData.userId,
      email: params.auditData.email,
      ipAddress: params.auditData.ipAddress || null,
      userAgent: params.auditData.userAgent || null,
    },
  });

  return { count: result.count, action: 'CONTACT_MESSAGE_READ' };
}
