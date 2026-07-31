import { NextRequest } from 'next/server';
import { handleBulkGalleryActive } from '@lib/gallery/gallery.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const POST = async (req: NextRequest) => {
  return withErrorHandler(handleBulkGalleryActive)(req);
};
