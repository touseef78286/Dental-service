import { NextRequest, NextResponse } from 'next/server';
import { getIpAddress } from '@lib/middleware/rate-limiter';
import {
  AdminServiceQuerySchema,
  CreateServiceSchema,
  UpdateServiceSchema,
  BulkServiceActiveSchema,
  ReorderServicesSchema,
} from './dental-service.validators';
import {
  getAdminServicesList,
  getServiceDetails,
  createNewService,
  updateExistingService,
  removeService,
  bulkToggleServiceActive,
  reorderServiceList,
} from './dental-service.service';
import { requireRole, requireAnyStaffSession } from '@lib/auth/guards';

function getUserAgent(req: NextRequest): string {
  return req.headers.get('user-agent') || 'unknown';
}

export async function handleGetServices(req: NextRequest): Promise<Response> {
  await requireAnyStaffSession();

  const { searchParams } = new URL(req.url);
  const queryObj: Record<string, unknown> = {};
  searchParams.forEach((value, key) => {
    if (value) queryObj[key] = value;
  });

  const query = AdminServiceQuerySchema.parse(queryObj);
  const result = await getAdminServicesList(query);
  return NextResponse.json({ success: true, ...result });
}

export async function handleGetServiceById(
  _req: NextRequest,
  params: { id: string },
): Promise<Response> {
  await requireAnyStaffSession();

  const service = await getServiceDetails(params.id);
  return NextResponse.json({ success: true, service });
}

export async function handleCreateService(req: NextRequest): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = CreateServiceSchema.parse(body);
  const service = await createNewService(input, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json(
    {
      success: true,
      message: `Service "${service.name}" created successfully.`,
      service,
    },
    { status: 201 },
  );
}

export async function handleUpdateService(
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

  const input = UpdateServiceSchema.parse(body);
  const service = await updateExistingService(
    params.id,
    input,
    session,
    getIpAddress(req),
    getUserAgent(req),
  );

  return NextResponse.json({
    success: true,
    message: `Service "${service.name}" updated successfully.`,
    service,
  });
}

export async function handleDeleteService(
  req: NextRequest,
  params: { id: string },
): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  const deleted = await removeService(params.id, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json({
    success: true,
    message: `Service "${deleted.name}" deleted successfully.`,
  });
}

export async function handleBulkServiceActive(req: NextRequest): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = BulkServiceActiveSchema.parse(body);
  const res = await bulkToggleServiceActive(input, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json({
    success: true,
    message: `Updated active state for ${res.count} services.`,
    count: res.count,
  });
}

export async function handleReorderServices(req: NextRequest): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = ReorderServicesSchema.parse(body);
  await reorderServiceList(input, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json({
    success: true,
    message: 'Services display order updated successfully.',
  });
}
