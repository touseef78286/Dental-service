import { NextRequest } from 'next/server';
import {
  handleGetDoctorById,
  handleUpdateDoctor,
  handleDeleteDoctor,
} from '@lib/doctors/doctor.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleGetDoctorById(r, resolvedParams))(req);
};

export const PATCH = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleUpdateDoctor(r, resolvedParams))(req);
};

export const DELETE = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleDeleteDoctor(r, resolvedParams))(req);
};
