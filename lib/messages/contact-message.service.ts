import { prisma } from '@lib/prisma';
import { ConflictError, NotFoundError } from '@lib/middleware/api-error-handler';
import {
  findAdminContactMessages,
  findContactMessageById,
  findActiveStaffById,
  createContactMessage as createContactMessageRepo,
  updateContactMessageStatusTx,
  assignContactMessageTx,
  deleteContactMessageTx,
  bulkUpdateContactMessageStatusTx,
  countUnreadContactMessages,
  AdminContactMessageListResult,
} from './contact-message.repository';
import type {
  AdminContactQueryInput,
  PublicContactInput,
  UpdateContactMessageStatusInput,
  AssignContactMessageInput,
  BulkContactMessageStatusInput,
} from './contact-message.validators';

// ---------------------------------------------------------------------------
// Public submit (contact form)
// ---------------------------------------------------------------------------

export async function submitContactMessage(input: PublicContactInput) {
  return createContactMessageRepo(input);
}

// ---------------------------------------------------------------------------
// Read operations
// ---------------------------------------------------------------------------

export async function getAdminContactMessagesList(
  queryInput: AdminContactQueryInput,
): Promise<AdminContactMessageListResult> {
  return await findAdminContactMessages(queryInput);
}

export async function getContactMessageDetails(id: string) {
  const message = await findContactMessageById(id);
  if (!message) {
    throw new NotFoundError('Contact message not found.');
  }
  return message;
}

export async function getUnreadContactMessagesCount(): Promise<number> {
  return await countUnreadContactMessages();
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

/**
 * Updates read/unread and replied transitions with OCC checks.
 */
export async function updateContactMessageStatus(params: {
  messageId: string;
  input: UpdateContactMessageStatusInput;
  changedById: string;
  changedByEmail: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  const message = await findContactMessageById(params.messageId);
  if (!message) {
    throw new NotFoundError('Contact message not found.');
  }

  // Optimistic Concurrency Control (OCC) check
  if (
    params.input.expectedUpdatedAt &&
    new Date(params.input.expectedUpdatedAt).getTime() !== message.updatedAt.getTime()
  ) {
    throw new ConflictError(
      'Contact message has been modified by another user. Please refresh and try again.',
    );
  }

  const dataToUpdate: {
    isRead?: boolean;
    readAt?: Date | null;
    repliedAt?: Date | null;
  } = {};
  const actions: string[] = [];

  if (params.input.isRead !== undefined && params.input.isRead !== message.isRead) {
    dataToUpdate.isRead = params.input.isRead;
    dataToUpdate.readAt = params.input.isRead ? new Date() : null;
    actions.push('CONTACT_MESSAGE_READ');
  }

  if (
    params.input.replied !== undefined &&
    ((params.input.replied && !message.repliedAt) || (!params.input.replied && message.repliedAt))
  ) {
    dataToUpdate.repliedAt = params.input.replied ? new Date() : null;
    actions.push('CONTACT_MESSAGE_REPLIED');
  }

  if (Object.keys(dataToUpdate).length === 0 || actions.length === 0) {
    return message;
  }

  // Execute inside transaction
  return await prisma.$transaction(async (tx) => {
    return updateContactMessageStatusTx(tx, {
      messageId: params.messageId,
      data: dataToUpdate,
      actions,
      auditData: {
        userId: params.changedById,
        email: params.changedByEmail,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
      },
    });
  });
}

/**
 * Assigns (or unassigns) a contact message to active staff with OCC checks.
 */
export async function assignContactMessage(params: {
  input: AssignContactMessageInput;
  changedById: string;
  changedByEmail: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  const message = await findContactMessageById(params.input.messageId);
  if (!message) {
    throw new NotFoundError('Contact message not found.');
  }

  // Optimistic Concurrency Control (OCC) check
  if (
    params.input.expectedUpdatedAt &&
    new Date(params.input.expectedUpdatedAt).getTime() !== message.updatedAt.getTime()
  ) {
    throw new ConflictError(
      'Contact message has been modified by another user. Please refresh and try again.',
    );
  }

  if (params.input.assignedToId) {
    const staff = await findActiveStaffById(params.input.assignedToId);
    if (!staff) {
      throw new NotFoundError(
        'The selected staff member does not exist or is not active. Please refresh and try again.',
      );
    }
  }

  // Execute inside transaction
  return await prisma.$transaction(async (tx) => {
    return assignContactMessageTx(tx, {
      messageId: params.input.messageId,
      assignedToId: params.input.assignedToId,
      auditData: {
        userId: params.changedById,
        email: params.changedByEmail,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
      },
    });
  });
}

/**
 * Deletes a contact message with audit trail.
 */
export async function deleteContactMessage(params: {
  messageId: string;
  changedById: string;
  changedByEmail: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  const message = await findContactMessageById(params.messageId);
  if (!message) {
    throw new NotFoundError('Contact message not found.');
  }

  // Execute inside transaction
  return await prisma.$transaction(async (tx) => {
    return deleteContactMessageTx(tx, {
      messageId: params.messageId,
      auditData: {
        userId: params.changedById,
        email: params.changedByEmail,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
      },
    });
  });
}

export interface BulkContactMessageResult {
  count: number;
  action: string;
}

/**
 * Executes bulk mark-read / mark-unread / delete returning an operation summary.
 */
export async function bulkUpdateContactMessages(params: {
  input: BulkContactMessageStatusInput;
  changedById: string;
  changedByEmail: string;
  ipAddress?: string;
  userAgent?: string;
}): Promise<BulkContactMessageResult> {
  return await prisma.$transaction(async (tx) => {
    return bulkUpdateContactMessageStatusTx(tx, {
      messageIds: params.input.messageIds,
      operation: params.input.operation,
      auditData: {
        userId: params.changedById,
        email: params.changedByEmail,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
      },
    });
  });
}

// ---------------------------------------------------------------------------
// CSV export (filter-aware)
// ---------------------------------------------------------------------------

function escapeCsv(str: string | null | undefined): string {
  if (!str) return '""';
  // Neutralize spreadsheet formula injection (cells beginning with =, +, -, @, tab, CR).
  const sanitized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = sanitized.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Generates formatted CSV string for export respecting search, filters, and sort options.
 */
export async function generateContactMessagesCsv(
  queryInput: AdminContactQueryInput,
): Promise<string> {
  // Overwrite pageSize to fetch all matching records (up to 5000)
  const exportQuery = { ...queryInput, page: 1, pageSize: 5000 };
  const { items } = await findAdminContactMessages(exportQuery);

  const headers = [
    'Name',
    'Email',
    'Phone',
    'Subject',
    'Message',
    'Status',
    'Read At',
    'Replied At',
    'Assigned To',
    'Created At',
  ];

  const rows = items.map((item) => {
    const createdStr = new Date(item.createdAt).toISOString();
    const readAtStr = item.readAt ? new Date(item.readAt).toISOString() : '';
    const repliedAtStr = item.repliedAt ? new Date(item.repliedAt).toISOString() : '';

    return [
      escapeCsv(item.name),
      escapeCsv(item.email),
      escapeCsv(item.phone || ''),
      escapeCsv(item.subject || ''),
      escapeCsv(item.message),
      escapeCsv(item.isRead ? 'Read' : 'Unread'),
      escapeCsv(readAtStr),
      escapeCsv(repliedAtStr),
      escapeCsv(item.assignedToName || 'Unassigned'),
      escapeCsv(createdStr),
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}
