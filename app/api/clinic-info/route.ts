import { withErrorHandler } from '@lib/middleware/api-error-handler';
import { handleGetClinicInfo } from '@lib/public/clinic-info.controller';

/**
 * GET /api/clinic-info
 *
 * Returns live clinic hours, slot configuration, working days, and
 * upcoming holidays. Cached via unstable_cache (tag public:clinic-info).
 * No auth, no rate limit (public read endpoint per DEC-017).
 */
export const GET = withErrorHandler(handleGetClinicInfo);
