import { NextRequest, NextResponse } from 'next/server';
import {
  AdminContactQuerySchema,
  UpdateContactMessageStatusSchema,
  AssignContactMessageSchema,
  BulkContactMessageStatusSchema,
} from './contact-message.validators';
import {
  getAdminContactMessagesList,
  getContactMessageDetails,
  getUnreadContactMessagesCount,
  updateContactMessageStatus,
  assignContactMessage,
  deleteContactMessage,
  bulkUpdateContactMessages,
  generateContactMessagesCsv,
} from './contact-message.service';
import { requireRole } from '@lib/auth/guards';
import { Role } from '@prisma/client';
import { getIpAddress } from '@lib/middleware/rate-limiter';

function getUserAgent(req: NextRequest): string {
  return req.headers.get('user-agent') || 'unknown';
}

/**
 * GET /api/admin/messages
 */
export async function handleGetContactMessages(req: NextRequest): Promise<Response> {
  const session = await requireRole([Role.ADMIN, Role.RECEPTIONIST]);

  const { searchParams } = new URL(req.url);
  const queryObj: Record<string, unknown> = {};
  searchParams.forEach((value, key) => {
    if (value) queryObj[key] = value;
  });

  const query = AdminContactQuerySchema.parse(queryObj);
  const result = await getAdminContactMessagesList(query);
  const unreadCount = await getUnreadContactMessagesCount();

  return NextResponse.json({
    success: true,
    ...result,
    unreadCount,
    actor: { id: session.id, role: session.role },
  });
}

/**
 * GET /api/admin/messages/[id]
 */
export async function handleGetContactMessageById(
  _req: NextRequest,
  params: { id: string },
): Promise<Response> {
  await requireRole([Role.ADMIN, Role.RECEPTIONIST]);

  const message = await getContactMessageDetails(params.id);
  return NextResponse.json({ success: true, message });
}

/**
 * PATCH /api/admin/messages/[id]
 */
export async function handleUpdateContactMessageStatus(
  req: NextRequest,
  params: { id: string },
): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = UpdateContactMessageStatusSchema.parse(body);

  // Reply marking is ADMIN-only; read/unread is allowed for ADMIN + RECEPTIONIST.
  const session =
    input.replied !== undefined
      ? await requireRole([Role.ADMIN])
      : await requireRole([Role.ADMIN, Role.RECEPTIONIST]);

  const updated = await updateContactMessageStatus({
    messageId: params.id,
    input,
    changedById: session.id,
    changedByEmail: session.email,
    ipAddress: getIpAddress(req),
    userAgent: getUserAgent(req),
  });

  return NextResponse.json({
    success: true,
    message: 'Contact message status updated successfully.',
    contactMessage: updated,
  });
}

/**
 * DELETE /api/admin/messages/[id]
 */
export async function handleDeleteContactMessage(
  req: NextRequest,
  params: { id: string },
): Promise<Response> {
  const session = await requireRole([Role.ADMIN]);

  await deleteContactMessage({
    messageId: params.id,
    changedById: session.id,
    changedByEmail: session.email,
    ipAddress: getIpAddress(req),
    userAgent: getUserAgent(req),
  });

  return NextResponse.json({
    success: true,
    message: 'Contact message deleted successfully.',
  });
}

/**
 * PATCH /api/admin/messages/assign
 */
export async function handleAssignContactMessage(req: NextRequest): Promise<Response> {
  const session = await requireRole([Role.ADMIN]);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = AssignContactMessageSchema.parse(body);
  const updated = await assignContactMessage({
    input,
    changedById: session.id,
    changedByEmail: session.email,
    ipAddress: getIpAddress(req),
    userAgent: getUserAgent(req),
  });

  return NextResponse.json({
    success: true,
    message: 'Contact message assignment updated successfully.',
    contactMessage: updated,
  });
}

/**
 * PATCH /api/admin/messages (bulk)
 */
export async function handleBulkContactMessages(req: NextRequest): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = BulkContactMessageStatusSchema.parse(body);

  // Bulk delete is ADMIN-only; mark-read/unread is allowed for ADMIN + RECEPTIONIST.
  const session =
    input.operation === 'delete'
      ? await requireRole([Role.ADMIN])
      : await requireRole([Role.ADMIN, Role.RECEPTIONIST]);

  const result = await bulkUpdateContactMessages({
    input,
    changedById: session.id,
    changedByEmail: session.email,
    ipAddress: getIpAddress(req),
    userAgent: getUserAgent(req),
  });

  return NextResponse.json({
    success: true,
    message: `Bulk operation completed. ${result.count} message(s) affected.`,
    ...result,
  });
}

/**
 * GET /api/admin/messages/export
 */
export async function handleExportContactMessagesCsv(req: NextRequest): Promise<Response> {
  await requireRole([Role.ADMIN]);

  const { searchParams } = new URL(req.url);
  const queryObj: Record<string, unknown> = {};
  searchParams.forEach((value, key) => {
    if (value) queryObj[key] = value;
  });

  const query = AdminContactQuerySchema.parse(queryObj);
  const csvContent = await generateContactMessagesCsv(query);

  const filename = `contact_messages_export_${new Date().toISOString().slice(0, 10)}.csv`;

  return new Response(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
