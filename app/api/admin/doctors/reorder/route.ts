import { NextRequest } from 'next/server';
import { handleReorderDoctors } from '@lib/doctors/doctor.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const POST = async (req: NextRequest) => {
  return withErrorHandler(handleReorderDoctors)(req);
};
