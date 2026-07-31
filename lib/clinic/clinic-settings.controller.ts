import { NextRequest, NextResponse } from 'next/server';
import { getIpAddress } from '@lib/middleware/rate-limiter';
import { UpdateClinicSettingsSchema, CreateHolidaySchema } from './clinic-settings.validators';
import {
  getClinicSettingsDetails,
  updateClinicSettingsDetails,
  getHolidaysList,
  addClinicHoliday,
  removeClinicHoliday,
} from './clinic-settings.service';
import { requireRole, requireAnyStaffSession } from '@lib/auth/guards';

function getUserAgent(req: NextRequest): string {
  return req.headers.get('user-agent') || 'unknown';
}

export async function handleGetSettings(_req: NextRequest): Promise<Response> {
  await requireAnyStaffSession();

  const settings = await getClinicSettingsDetails();
  return NextResponse.json({ success: true, settings });
}

export async function handleUpdateSettings(req: NextRequest): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = UpdateClinicSettingsSchema.parse(body);
  await updateClinicSettingsDetails(input, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json({
    success: true,
    message: 'Clinic operating settings updated successfully.',
  });
}

export async function handleGetHolidays(_req: NextRequest): Promise<Response> {
  await requireAnyStaffSession();

  const holidays = await getHolidaysList();
  return NextResponse.json({ success: true, holidays });
}

export async function handleCreateHoliday(req: NextRequest): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = CreateHolidaySchema.parse(body);
  const holiday = await addClinicHoliday(input, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json(
    {
      success: true,
      message: `Clinic holiday added for ${input.date}.`,
      holiday,
    },
    { status: 201 },
  );
}

export async function handleDeleteHoliday(
  req: NextRequest,
  params: { id: string },
): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  const deleted = await removeClinicHoliday(
    params.id,
    session,
    getIpAddress(req),
    getUserAgent(req),
  );

  return NextResponse.json({
    success: true,
    message: 'Clinic holiday removed successfully.',
    deletedId: deleted.id,
  });
}
