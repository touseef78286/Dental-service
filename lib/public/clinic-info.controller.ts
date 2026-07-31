import { NextResponse } from 'next/server';
import { getPublicClinicInfo, PUBLIC_CLINIC_INFO_REVALIDATE } from './clinic-info.service';

/**
 * GET /api/clinic-info
 *
 * Returns live clinic hours, slot configuration, working days and upcoming
 * holidays. Cached via unstable_cache (tag public:clinic-info). No auth, no
 * rate limit — public read endpoint (per DEC-017).
 */
export async function handleGetClinicInfo(): Promise<Response> {
  const data = await getPublicClinicInfo();

  return NextResponse.json(
    { success: true, data },
    {
      headers: {
        'Cache-Control': `public, s-maxage=${PUBLIC_CLINIC_INFO_REVALIDATE}, stale-while-revalidate=60`,
      },
    },
  );
}
