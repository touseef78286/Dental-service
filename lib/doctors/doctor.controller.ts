import { NextRequest, NextResponse } from 'next/server';
import { getIpAddress } from '@lib/middleware/rate-limiter';
import {
  AdminDoctorQuerySchema,
  CreateDoctorSchema,
  UpdateDoctorSchema,
  BulkDoctorActiveSchema,
  ReorderDoctorsSchema,
} from './doctor.validators';
import {
  getAdminDoctorsList,
  getDoctorDetails,
  createNewDoctor,
  updateExistingDoctor,
  removeDoctor,
  bulkToggleDoctorActive,
  reorderDoctorList,
} from './doctor.service';
import { requireRole, requireAnyStaffSession } from '@lib/auth/guards';

function getUserAgent(req: NextRequest): string {
  return req.headers.get('user-agent') || 'unknown';
}

export async function handleGetDoctors(req: NextRequest): Promise<Response> {
  await requireAnyStaffSession();

  const { searchParams } = new URL(req.url);
  const queryObj: Record<string, unknown> = {};
  searchParams.forEach((value, key) => {
    if (value) queryObj[key] = value;
  });

  const query = AdminDoctorQuerySchema.parse(queryObj);
  const result = await getAdminDoctorsList(query);
  return NextResponse.json({ success: true, ...result });
}

export async function handleGetDoctorById(
  _req: NextRequest,
  params: { id: string },
): Promise<Response> {
  await requireAnyStaffSession();

  const doctor = await getDoctorDetails(params.id);
  return NextResponse.json({ success: true, doctor });
}

export async function handleCreateDoctor(req: NextRequest): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = CreateDoctorSchema.parse(body);
  const result = await createNewDoctor(input, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json(
    {
      success: true,
      message: `Doctor account for "${result.user.name}" created successfully.`,
      doctor: result,
    },
    { status: 201 },
  );
}

export async function handleUpdateDoctor(
  req: NextRequest,
  params: { id: string },
): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = UpdateDoctorSchema.parse(body);
  const result = await updateExistingDoctor(
    params.id,
    input,
    session,
    getIpAddress(req),
    getUserAgent(req),
  );

  return NextResponse.json({
    success: true,
    message: `Doctor profile for "${result.user.name}" updated successfully.`,
    doctor: result,
  });
}

export async function handleDeleteDoctor(
  req: NextRequest,
  params: { id: string },
): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  const deleted = await removeDoctor(params.id, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json({
    success: true,
    message: `Doctor account for "${deleted.name}" deleted successfully.`,
  });
}

export async function handleBulkDoctorActive(req: NextRequest): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = BulkDoctorActiveSchema.parse(body);
  const res = await bulkToggleDoctorActive(input, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json({
    success: true,
    message: `Updated active state for ${res.count} doctor account(s).`,
    count: res.count,
  });
}

export async function handleReorderDoctors(req: NextRequest): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = ReorderDoctorsSchema.parse(body);
  await reorderDoctorList(input, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json({
    success: true,
    message: 'Doctor display order updated successfully.',
  });
}
