import { NextRequest } from 'next/server';
import { handleReorderGallery } from '@lib/gallery/gallery.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const POST = async (req: NextRequest) => {
  return withErrorHandler(handleReorderGallery)(req);
};
