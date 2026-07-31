import { NextRequest } from 'next/server';
import {
  handleGetGalleryItemById,
  handleUpdateGalleryItem,
  handleDeleteGalleryItem,
} from '@lib/gallery/gallery.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleGetGalleryItemById(r, resolvedParams))(req);
};

export const PATCH = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleUpdateGalleryItem(r, resolvedParams))(req);
};

export const DELETE = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleDeleteGalleryItem(r, resolvedParams))(req);
};
