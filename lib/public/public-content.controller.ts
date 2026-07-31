import { NextResponse } from 'next/server';
import { getActiveServices, PUBLIC_CONTENT_REVALIDATE } from './public-content.service';

// ---------------------------------------------------------------------------
// Public Content Controller (Milestone 6.6, Phase A)
//
// Thin HTTP ↔ service mapping for the public read-only surface. No auth and no
// rate limiting — these are public GET endpoints (per DEC-017, only POST
// endpoints are rate limited). The route wraps this handler with
// withErrorHandler (existing convention, see app/api/admin/gallery/route.ts).
// ---------------------------------------------------------------------------

/**
 * GET /api/services — active services as PublicServiceDTO[]. Response is
 * cached via unstable_cache in the service layer; Cache-Control mirrors the
 * shared revalidation interval so CDN/proxy caches expire in lockstep.
 */
export async function handleGetPublicServices(): Promise<Response> {
  const data = await getActiveServices();

  return NextResponse.json(
    { success: true, data },
    {
      headers: {
        'Cache-Control': `public, s-maxage=${PUBLIC_CONTENT_REVALIDATE}, stale-while-revalidate=60`,
      },
    },
  );
}
