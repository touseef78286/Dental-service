import { NextRequest, NextResponse } from 'next/server';
import { getIpAddress } from '@lib/middleware/rate-limiter';
import {
  CreateAppointmentSchema,
  AvailabilityQuerySchema,
  AdminAppointmentQuerySchema,
  UpdateAppointmentStatusSchema,
  UpdateAppointmentDetailsSchema,
  BulkAppointmentStatusSchema,
} from './appointment.validators';
import {
  bookAppointment,
  getAvailableSlots,
  getAdminAppointmentsList,
  getAdminAppointmentDetails,
  changeAppointmentStatus,
  changeAppointmentDetails,
  bulkChangeAppointmentStatus,
  generateAppointmentsCsv,
  getDoctorsList,
  AVAILABILITY_CACHE_TTL,
} from './appointment.service';
import { requireRole } from '@lib/auth/guards';
import { Role } from '@prisma/client';

function getUserAgent(req: NextRequest): string {
  return req.headers.get('user-agent') || 'unknown';
}

/**
 * POST /api/appointments
 */
export async function handleCreateAppointment(req: NextRequest): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = CreateAppointmentSchema.parse(body);
  const result = await bookAppointment(input);
  return NextResponse.json(result, { status: 201 });
}

/**
 * GET /api/appointments/availability
 */
export async function handleGetAvailability(req: NextRequest): Promise<Response> {
  const { searchParams } = new URL(req.url);

  const query = AvailabilityQuerySchema.parse({
    serviceId: searchParams.get('serviceId') ?? '',
    date: searchParams.get('date') ?? '',
  });

  const result = await getAvailableSlots(query);

  return NextResponse.json(
    { success: true, ...result },
    {
      headers: {
        'Cache-Control': `public, s-maxage=${AVAILABILITY_CACHE_TTL}, stale-while-revalidate=30`,
      },
    },
  );
}

/**
 * GET /api/admin/appointments
 */
export async function handleGetAdminAppointments(req: NextRequest): Promise<Response> {
  await requireRole([Role.ADMIN, Role.RECEPTIONIST]);

  const { searchParams } = new URL(req.url);

  const queryObj: Record<string, unknown> = {};
  searchParams.forEach((value, key) => {
    if (value) queryObj[key] = value;
  });

  const query = AdminAppointmentQuerySchema.parse(queryObj);
  const result = await getAdminAppointmentsList(query);
  return NextResponse.json({ success: true, ...result });
}

/**
 * GET /api/admin/appointments/[id]
 */
export async function handleGetAppointmentById(
  _req: NextRequest,
  params: { id: string },
): Promise<Response> {
  await requireRole([Role.ADMIN, Role.RECEPTIONIST]);

  const appointment = await getAdminAppointmentDetails(params.id);
  return NextResponse.json({ success: true, appointment });
}

/**
 * PATCH /api/admin/appointments/[id]/status
 */
export async function handleUpdateAppointmentStatus(
  req: NextRequest,
  params: { id: string },
): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const session = await requireRole([Role.ADMIN, Role.RECEPTIONIST]);

  const input = UpdateAppointmentStatusSchema.parse(body);
  const updated = await changeAppointmentStatus({
    appointmentId: params.id,
    input,
    changedById: session.id,
    changedByEmail: session.email,
    ipAddress: getIpAddress(req),
    userAgent: getUserAgent(req),
  });

  return NextResponse.json({
    success: true,
    message: `Appointment status updated to ${updated.status}`,
    appointment: updated,
  });
}

/**
 * PATCH /api/admin/appointments/[id]/details
 */
export async function handleUpdateAppointmentDetails(
  req: NextRequest,
  params: { id: string },
): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const session = await requireRole([Role.ADMIN, Role.RECEPTIONIST]);

  const input = UpdateAppointmentDetailsSchema.parse(body);
  const updated = await changeAppointmentDetails({
    appointmentId: params.id,
    input,
    changedById: session.id,
    changedByEmail: session.email,
    ipAddress: getIpAddress(req),
    userAgent: getUserAgent(req),
  });

  return NextResponse.json({
    success: true,
    message: 'Appointment details updated successfully',
    appointment: updated,
  });
}

/**
 * POST /api/admin/appointments/bulk-status
 */
export async function handleBulkAppointmentStatus(req: NextRequest): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const session = await requireRole([Role.ADMIN, Role.RECEPTIONIST]);

  const input = BulkAppointmentStatusSchema.parse(body);
  const result = await bulkChangeAppointmentStatus({
    input,
    changedById: session.id,
    changedByEmail: session.email,
    ipAddress: getIpAddress(req),
    userAgent: getUserAgent(req),
  });

  return NextResponse.json({
    success: true,
    message: `Bulk status update completed. ${result.successful.length} succeeded, ${result.failed.length} failed.`,
    ...result,
  });
}

/**
 * GET /api/admin/appointments/export
 */
export async function handleExportAppointmentsCsv(req: NextRequest): Promise<Response> {
  await requireRole([Role.ADMIN]);

  const { searchParams } = new URL(req.url);

  const queryObj: Record<string, unknown> = {};
  searchParams.forEach((value, key) => {
    if (value) queryObj[key] = value;
  });

  const query = AdminAppointmentQuerySchema.parse(queryObj);
  const csvContent = await generateAppointmentsCsv(query);

  const filename = `appointments_export_${new Date().toISOString().slice(0, 10)}.csv`;

  return new Response(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}

/**
 * GET /api/admin/doctors
 */
export async function handleGetDoctors(_req: NextRequest): Promise<Response> {
  const doctors = await getDoctorsList();
  return NextResponse.json({ success: true, doctors });
}
