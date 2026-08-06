import { prisma } from '@lib/prisma';
import { AppointmentStatus } from '@prisma/client';
import { revalidateTag, unstable_cache } from 'next/cache';
import { getClinicSettings, isClinicHoliday } from '@lib/clinic/clinic-settings.repository';
import { PKT_OFFSET_HOURS } from '@utils/datetime';
import {
  ConflictError,
  NotFoundError,
  UnprocessableError,
} from '@lib/middleware/api-error-handler';
import {
  createAppointment,
  findActiveService,
  findAppointmentsByServiceAndDate,
  findConflictingAppointment,
  nextSequenceForYear,
  findAdminAppointments,
  findAppointmentById,
  updateAppointmentStatusTx,
  updateAppointmentDetailsTx,
  findAllDoctors,
  AdminAppointmentListResult,
} from './appointment.repository';
import type {
  AvailabilityQueryInput,
  CreateAppointmentInput,
  AdminAppointmentQueryInput,
  UpdateAppointmentStatusInput,
  UpdateAppointmentDetailsInput,
  BulkAppointmentStatusInput,
} from './appointment.validators';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const AVAILABILITY_CACHE_TTL = 60;

export const AVAILABILITY_CACHE_TAG = 'public:availability' as const;

// ---------------------------------------------------------------------------
// State Machine Definition (Strict Terminal States)
// ---------------------------------------------------------------------------

const ALLOWED_STATUS_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  [AppointmentStatus.PENDING]: [AppointmentStatus.CONFIRMED, AppointmentStatus.CANCELLED],
  [AppointmentStatus.CONFIRMED]: [
    AppointmentStatus.COMPLETED,
    AppointmentStatus.CANCELLED,
    AppointmentStatus.NO_SHOW,
  ],
  // Terminal states — No transitions out allowed
  [AppointmentStatus.COMPLETED]: [],
  [AppointmentStatus.CANCELLED]: [],
  [AppointmentStatus.NO_SHOW]: [],
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function generateSlots(openTime: string, closeTime: string, slotDuration: number): string[] {
  const start = hhmmToMinutes(openTime);
  const end = hhmmToMinutes(closeTime);
  const slots: string[] = [];

  for (let current = start; current < end; current += slotDuration) {
    const h = Math.floor(current / 60)
      .toString()
      .padStart(2, '0');
    const m = (current % 60).toString().padStart(2, '0');
    slots.push(`${h}:${m}`);
  }
  return slots;
}

function utcDateToPktHHMM(date: Date): string {
  const utcMinutes = date.getUTCHours() * 60 + date.getUTCMinutes();
  const pktMinutes = (utcMinutes + PKT_OFFSET_HOURS * 60) % (24 * 60);
  const h = Math.floor(pktMinutes / 60)
    .toString()
    .padStart(2, '0');
  const m = (pktMinutes % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

function extractLocalHHMM(isoString: string): string {
  const match = isoString.match(/T(\d{2}):(\d{2})/);
  if (!match) return '';
  return `${match[1]}:${match[2]}`;
}

function dayOfWeekFromDateStr(dateStr: string): number {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

function formatAppointmentNumber(year: number, seq: number): string {
  return `ADS-${year}-${seq.toString().padStart(5, '0')}`;
}

// ---------------------------------------------------------------------------
// Exported types
// ---------------------------------------------------------------------------

export interface SlotResult {
  time: string;
  available: boolean;
}

export interface AvailabilityResult {
  date: string;
  serviceId: string;
  serviceName: string;
  openTime: string;
  closeTime: string;
  isWorkingDay: boolean;
  slots: SlotResult[];
}

export interface BookingResult {
  success: true;
  appointmentNumber: string;
  service: string;
  dateTime: string;
  message: string;
}

export interface BulkStatusResult {
  successful: string[];
  failed: Array<{ id: string; reason: string }>;
}

// ---------------------------------------------------------------------------
// getAvailableSlots
// ---------------------------------------------------------------------------

async function getAvailabilityImpl(input: AvailabilityQueryInput): Promise<AvailabilityResult> {
  const service = await findActiveService(input.serviceId);
  if (!service) {
    throw new NotFoundError('Service not found or is not currently available.');
  }

  const settings = await getClinicSettings();

  const allSlots = generateSlots(settings.openTime, settings.closeTime, settings.slotDuration);
  const unavailableResult = (isWorkingDay: boolean): AvailabilityResult => ({
    date: input.date,
    serviceId: input.serviceId,
    serviceName: service.name,
    openTime: settings.openTime,
    closeTime: settings.closeTime,
    isWorkingDay,
    slots: allSlots.map((time) => ({ time, available: false })),
  });

  const dayOfWeek = dayOfWeekFromDateStr(input.date);
  if (!settings.workingDays.includes(dayOfWeek)) {
    return unavailableResult(false);
  }

  if (await isClinicHoliday(input.date)) {
    return unavailableResult(true);
  }

  const [year, month, day] = input.date.split('-').map(Number);
  const dateStart = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  const dateEnd = new Date(Date.UTC(year, month - 1, day + 1, 0, 0, 0, 0));

  const booked = await findAppointmentsByServiceAndDate(input.serviceId, dateStart, dateEnd);

  const bookedPktTimes = new Set(booked.map((a) => utcDateToPktHHMM(a.dateTime)));

  return {
    date: input.date,
    serviceId: input.serviceId,
    serviceName: service.name,
    openTime: settings.openTime,
    closeTime: settings.closeTime,
    isWorkingDay: true,
    slots: allSlots.map((time) => ({
      time,
      available: !bookedPktTimes.has(time),
    })),
  };
}

export const getAvailableSlots = unstable_cache(getAvailabilityImpl, ['public', 'availability'], {
  tags: [AVAILABILITY_CACHE_TAG],
  revalidate: AVAILABILITY_CACHE_TTL,
});

// ---------------------------------------------------------------------------
// bookAppointment
// ---------------------------------------------------------------------------

export async function bookAppointment(input: CreateAppointmentInput): Promise<BookingResult> {
  const appointmentDate = new Date(input.dateTime);
  if (isNaN(appointmentDate.getTime())) {
    throw new UnprocessableError('Invalid dateTime value.');
  }

  if (appointmentDate <= new Date()) {
    throw new UnprocessableError('Appointment must be scheduled at a future date and time.');
  }

  const service = await findActiveService(input.serviceId);
  if (!service) {
    throw new NotFoundError('Service not found or is not currently available.');
  }

  const localDateStr = input.dateTime.slice(0, 10);

  const settings = await getClinicSettings();

  const dayOfWeek = dayOfWeekFromDateStr(localDateStr);
  if (!settings.workingDays.includes(dayOfWeek)) {
    throw new UnprocessableError('The clinic is not open on this day of the week.');
  }

  if (await isClinicHoliday(localDateStr)) {
    throw new UnprocessableError('The clinic is closed on this date.');
  }

  const requestedLocalTime = extractLocalHHMM(input.dateTime);
  const validSlots = generateSlots(settings.openTime, settings.closeTime, settings.slotDuration);

  if (!requestedLocalTime || !validSlots.includes(requestedLocalTime)) {
    throw new UnprocessableError(
      `Appointment time must be within clinic hours (${settings.openTime}–${settings.closeTime}) ` +
        `and align with ${settings.slotDuration}-minute slots.`,
    );
  }

  const year = appointmentDate.getUTCFullYear();

  const appointment = await prisma.$transaction(async (tx) => {
    const conflict = await findConflictingAppointment(tx, input.serviceId, appointmentDate);
    if (conflict) {
      throw new ConflictError('This time slot is already booked. Please choose a different time.');
    }

    const seq = await nextSequenceForYear(tx, year);
    const appointmentNumber = formatAppointmentNumber(year, seq);

    return createAppointment(tx, {
      appointmentNumber,
      name: input.name,
      email: input.email,
      phone: input.phone,
      serviceId: input.serviceId,
      dateTime: appointmentDate,
      notes: input.notes,
    });
  });

  revalidateTag(AVAILABILITY_CACHE_TAG);

  return {
    success: true,
    appointmentNumber: appointment.appointmentNumber,
    service: service.name,
    dateTime: appointment.dateTime.toISOString(),
    message: `Your appointment has been confirmed. Reference: ${appointment.appointmentNumber}. We will contact you shortly.`,
  };
}

// ---------------------------------------------------------------------------
// Administrative Service Methods (Business Logic & State Machine Rules)
// ---------------------------------------------------------------------------

export async function getAdminAppointmentsList(
  queryInput: AdminAppointmentQueryInput,
): Promise<AdminAppointmentListResult> {
  return await findAdminAppointments(queryInput);
}

export async function getAdminAppointmentDetails(id: string) {
  const appointment = await findAppointmentById(id);
  if (!appointment) {
    throw new NotFoundError('Appointment not found.');
  }
  // Normalize Prisma Decimal → Number so JSON serializes consistently (list + detail).
  if (appointment.service?.price !== undefined && appointment.service.price !== null) {
    return {
      ...appointment,
      service: { ...appointment.service, price: Number(appointment.service.price) },
    };
  }
  return appointment;
}

export async function getDoctorsList() {
  return await findAllDoctors();
}

/**
 * Changes appointment status following strict state machine rules and OCC checks.
 */
export async function changeAppointmentStatus(params: {
  appointmentId: string;
  input: UpdateAppointmentStatusInput;
  changedById: string;
  changedByEmail: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  const appointment = await findAppointmentById(params.appointmentId);
  if (!appointment) {
    throw new NotFoundError('Appointment not found.');
  }

  // Optimistic Concurrency Control (OCC) check
  if (
    params.input.expectedUpdatedAt &&
    new Date(params.input.expectedUpdatedAt).getTime() !== appointment.updatedAt.getTime()
  ) {
    throw new ConflictError(
      'Appointment has been modified by another user. Please refresh and try again.',
    );
  }

  // State Machine Validation (Business Rule)
  const allowed = ALLOWED_STATUS_TRANSITIONS[appointment.status] || [];
  if (!allowed.includes(params.input.status)) {
    throw new UnprocessableError(
      `Cannot transition appointment from ${appointment.status} to ${params.input.status}. This is a terminal or invalid state transition.`,
    );
  }

  // Execute inside transaction
  return await prisma.$transaction(async (tx) => {
    return updateAppointmentStatusTx(tx, {
      appointmentId: params.appointmentId,
      fromStatus: appointment.status,
      toStatus: params.input.status,
      changedById: params.changedById,
      changedByEmail: params.changedByEmail,
      reason: params.input.reason,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    });
  });
}

/**
 * Updates doctor assignment and notes with OCC checks.
 */
export async function changeAppointmentDetails(params: {
  appointmentId: string;
  input: UpdateAppointmentDetailsInput;
  changedById: string;
  changedByEmail: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  const appointment = await findAppointmentById(params.appointmentId);
  if (!appointment) {
    throw new NotFoundError('Appointment not found.');
  }

  // Optimistic Concurrency Control (OCC) check
  if (
    params.input.expectedUpdatedAt &&
    new Date(params.input.expectedUpdatedAt).getTime() !== appointment.updatedAt.getTime()
  ) {
    throw new ConflictError(
      'Appointment has been modified by another user. Please refresh and try again.',
    );
  }

  // Execute inside transaction
  return await prisma.$transaction(async (tx) => {
    return updateAppointmentDetailsTx(tx, {
      appointmentId: params.appointmentId,
      assignedDoctorId: params.input.assignedDoctorId,
      notes: params.input.notes,
      changedById: params.changedById,
      changedByEmail: params.changedByEmail,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    });
  });
}

/**
 * Executes bulk status update returning detailed summary of successes and failures.
 */
export async function bulkChangeAppointmentStatus(params: {
  input: BulkAppointmentStatusInput;
  changedById: string;
  changedByEmail: string;
  ipAddress?: string;
  userAgent?: string;
}): Promise<BulkStatusResult> {
  const successful: string[] = [];
  const failed: Array<{ id: string; reason: string }> = [];

  for (const id of params.input.appointmentIds) {
    try {
      const appointment = await findAppointmentById(id);
      if (!appointment) {
        failed.push({ id, reason: 'Appointment not found.' });
        continue;
      }

      const allowed = ALLOWED_STATUS_TRANSITIONS[appointment.status] || [];
      if (!allowed.includes(params.input.status)) {
        failed.push({
          id,
          reason: `Invalid transition from ${appointment.status} to ${params.input.status}.`,
        });
        continue;
      }

      await prisma.$transaction(async (tx) => {
        await updateAppointmentStatusTx(tx, {
          appointmentId: id,
          fromStatus: appointment.status,
          toStatus: params.input.status,
          changedById: params.changedById,
          changedByEmail: params.changedByEmail,
          reason: params.input.reason,
          ipAddress: params.ipAddress,
          userAgent: params.userAgent,
        });
      });

      successful.push(id);
    } catch (err: unknown) {
      failed.push({ id, reason: err instanceof Error ? err.message : 'Update failed.' });
    }
  }

  return { successful, failed };
}

/**
 * Generates formatted CSV string for export respecting search, filters, and sort options.
 */
export async function generateAppointmentsCsv(
  queryInput: AdminAppointmentQueryInput,
): Promise<string> {
  // Overwrite pageSize to fetch all matching records (up to 5000)
  const exportQuery = { ...queryInput, page: 1, pageSize: 5000 };
  const { items } = await findAdminAppointments(exportQuery);

  const headers = [
    'Appointment Number',
    'Patient Name',
    'Email',
    'Phone',
    'Service',
    'Assigned Doctor',
    'Status',
    'Appointment Date',
    'Appointment Time',
    'Notes',
    'Created At',
  ];

  const escapeCsv = (str: string | null | undefined): string => {
    if (!str) return '""';
    // Neutralize spreadsheet formula injection (cells beginning with =, +, -, @, tab, CR).
    const sanitized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    const escaped = sanitized.replace(/"/g, '""');
    return `"${escaped}"`;
  };

  const rows = items.map((item) => {
    const aptDate = new Date(item.dateTime);
    const dateStr = aptDate.toISOString().split('T')[0];
    const timeStr = utcDateToPktHHMM(aptDate);
    const createdStr = new Date(item.createdAt).toISOString();

    return [
      escapeCsv(item.appointmentNumber),
      escapeCsv(item.name),
      escapeCsv(item.email),
      escapeCsv(item.phone),
      escapeCsv(item.serviceName),
      escapeCsv(item.assignedDoctorName || 'Unassigned'),
      escapeCsv(item.status),
      escapeCsv(dateStr),
      escapeCsv(timeStr),
      escapeCsv(item.notes || ''),
      escapeCsv(createdStr),
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}
