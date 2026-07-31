import { NextRequest } from 'next/server';
import {
  handleGetContactMessageById,
  handleUpdateContactMessageStatus,
  handleDeleteContactMessage,
} from '@lib/messages/contact-message.controller';
import { withErrorHandler } from '@lib/middleware/api-error-handler';

export const GET = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleGetContactMessageById(r, resolvedParams))(req);
};

export const PATCH = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleUpdateContactMessageStatus(r, resolvedParams))(req);
};

export const DELETE = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  return withErrorHandler((r) => handleDeleteContactMessage(r, resolvedParams))(req);
};
