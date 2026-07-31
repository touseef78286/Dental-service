import { NextRequest, NextResponse } from 'next/server';
import { getIpAddress } from '@lib/middleware/rate-limiter';
import {
  AdminGalleryQuerySchema,
  CreateGalleryItemSchema,
  UpdateGalleryItemSchema,
  BulkGalleryActiveSchema,
  ReorderGallerySchema,
} from './gallery.validators';
import {
  getAdminGalleryList,
  getGalleryItemDetails,
  createNewGalleryItem,
  updateExistingGalleryItem,
  removeGalleryItem,
  bulkToggleGalleryActive,
  reorderGalleryList,
} from './gallery.service';
import { requireRole, requireAnyStaffSession } from '@lib/auth/guards';

function getUserAgent(req: NextRequest): string {
  return req.headers.get('user-agent') || 'unknown';
}

export async function handleGetGalleryItems(req: NextRequest): Promise<Response> {
  await requireAnyStaffSession();

  const { searchParams } = new URL(req.url);
  const queryObj: Record<string, unknown> = {};
  searchParams.forEach((value, key) => {
    if (value) queryObj[key] = value;
  });

  const query = AdminGalleryQuerySchema.parse(queryObj);
  const result = await getAdminGalleryList(query);
  return NextResponse.json({ success: true, ...result });
}

export async function handleGetGalleryItemById(
  _req: NextRequest,
  params: { id: string },
): Promise<Response> {
  await requireAnyStaffSession();

  const item = await getGalleryItemDetails(params.id);
  return NextResponse.json({ success: true, item });
}

export async function handleCreateGalleryItem(req: NextRequest): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = CreateGalleryItemSchema.parse(body);
  const item = await createNewGalleryItem(input, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json(
    {
      success: true,
      message: `Gallery item "${item.title}" created successfully.`,
      item,
    },
    { status: 201 },
  );
}

export async function handleUpdateGalleryItem(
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

  const input = UpdateGalleryItemSchema.parse(body);
  const item = await updateExistingGalleryItem(
    params.id,
    input,
    session,
    getIpAddress(req),
    getUserAgent(req),
  );

  return NextResponse.json({
    success: true,
    message: `Gallery item "${item.title}" updated successfully.`,
    item,
  });
}

export async function handleDeleteGalleryItem(
  req: NextRequest,
  params: { id: string },
): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  const deleted = await removeGalleryItem(params.id, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json({
    success: true,
    message: `Gallery item "${deleted.title}" deleted successfully.`,
  });
}

export async function handleBulkGalleryActive(req: NextRequest): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = BulkGalleryActiveSchema.parse(body);
  const res = await bulkToggleGalleryActive(input, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json({
    success: true,
    message: `Updated active state for ${res.count} gallery item(s).`,
    count: res.count,
  });
}

export async function handleReorderGallery(req: NextRequest): Promise<Response> {
  const session = await requireRole(['ADMIN']);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }

  const input = ReorderGallerySchema.parse(body);
  await reorderGalleryList(input, session, getIpAddress(req), getUserAgent(req));

  return NextResponse.json({
    success: true,
    message: 'Gallery display order updated successfully.',
  });
}
