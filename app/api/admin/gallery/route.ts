import { NextRequest } from 'next/server';
import { handleGetGalleryItems, handleCreateGalleryItem } from '@lib/gallery/gallery.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest) => {
  return withErrorHandler(handleGetGalleryItems)(req);
};

export const POST = async (req: NextRequest) => {
  return withErrorHandler(handleCreateGalleryItem)(req);
};
