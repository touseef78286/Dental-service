import { NextRequest } from 'next/server';
import { handleGetDoctors, handleCreateDoctor } from '@lib/doctors/doctor.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest) => {
  return withErrorHandler(handleGetDoctors)(req);
};

export const POST = async (req: NextRequest) => {
  return withErrorHandler(handleCreateDoctor)(req);
};
