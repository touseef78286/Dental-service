import { NextRequest } from 'next/server';
import { handleBulkDoctorActive } from '@lib/doctors/doctor.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const POST = async (req: NextRequest) => {
  return withErrorHandler(handleBulkDoctorActive)(req);
};
