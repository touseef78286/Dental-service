import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

// ---------------------------------------------------------------------------
// Error classes
// ---------------------------------------------------------------------------

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
    // Ensure instanceof works correctly after TypeScript compilation
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, message);
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message);
    this.name = 'ConflictError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(404, message);
    this.name = 'NotFoundError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class UnprocessableError extends AppError {
  constructor(message: string) {
    super(422, message);
    this.name = 'UnprocessableError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized access') {
    super(401, message);
    this.name = 'UnauthorizedError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden action') {
    super(403, message);
    this.name = 'ForbiddenError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

type RouteHandler = (req: NextRequest) => Promise<Response>;

/**
 * Wraps a Next.js route handler with unified error handling.
 *
 * Catch order (most specific → least specific):
 *  1. ZodError          → 400 with per-field details
 *  2. SyntaxError       → 400 "Invalid JSON body"
 *  3. AppError subclass → statusCode from the error class
 *  4. Prisma P2002      → 409 (unique constraint — double-booking race condition)
 *  5. Prisma P2025      → 404 (record not found at DB level)
 *  6. Unknown           → 500 Internal server error (logged)
 */
export function withErrorHandler(handler: RouteHandler): RouteHandler {
  return async (req) => {
    try {
      return await handler(req);
    } catch (error) {
      // ── 1. Zod validation failure ─────────────────────────────────────────
      if (error instanceof ZodError) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation failed',
            details: error.issues.map((issue) => ({
              field: issue.path.join('.'),
              message: issue.message,
            })),
          },
          { status: 400 },
        );
      }

      // ── 2. Malformed JSON body ────────────────────────────────────────────
      if (error instanceof SyntaxError) {
        return NextResponse.json({ success: false, error: 'Invalid JSON body.' }, { status: 400 });
      }

      // ── 3. Application errors (ValidationError, NotFoundError, etc.) ──────
      if (error instanceof AppError) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: error.statusCode },
        );
      }

      // ── 4. Prisma known errors ────────────────────────────────────────────
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        switch (error.code) {
          case 'P2002':
            // Unique constraint violation — concurrent double-booking race condition
            return NextResponse.json(
              {
                success: false,
                error: 'This time slot is already booked. Please choose a different time.',
              },
              { status: 409 },
            );
          case 'P2025':
            // Record not found (e.g. foreign key target deleted between check and write)
            return NextResponse.json(
              { success: false, error: 'The requested resource no longer exists.' },
              { status: 404 },
            );
          default:
            // Other known Prisma errors → treat as server error but log the code
            console.error('[API Error] Prisma error code:', error.code, error);
            return NextResponse.json(
              { success: false, error: 'A database error occurred.' },
              { status: 500 },
            );
        }
      }

      // ── 5. Unknown errors ─────────────────────────────────────────────────
      console.error('[API Error]', error);
      return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
  };
}
