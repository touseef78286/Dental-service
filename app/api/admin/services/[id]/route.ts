import { NextRequest } from 'next/server';
import {
  handleGetServiceById,
  handleUpdateService,
  handleDeleteService,
} from '@lib/services/dental-service.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleGetServiceById(r, resolvedParams))(req);
};

export const PATCH = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleUpdateService(r, resolvedParams))(req);
};

export const DELETE = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleDeleteService(r, resolvedParams))(req);
};
