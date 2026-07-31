import { withErrorHandler } from '@lib/middleware/api-error-handler';
import { handleGetAvailability } from '@lib/appointments/appointment.controller';

/**
 * GET /api/appointments/availability?serviceId=<id>&date=<YYYY-MM-DD>
 *
 * Returns available time slots for a given service on a given date.
 * - Slot times are derived from ClinicSettings (openTime, closeTime, slotDuration)
 * - Holiday dates return all slots as unavailable
 * - Booked (PENDING or CONFIRMED) appointments mark their slot as unavailable
 *
 * Responses:
 *   200  { date, serviceId, openTime, closeTime, slots: [{ time, available }] }
 *   400  Missing or invalid query params
 *   500  Unexpected server error
 */
export const GET = withErrorHandler(handleGetAvailability);
