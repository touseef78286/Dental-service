import { prisma } from '@lib/prisma';
import { ConflictError, NotFoundError } from '@lib/middleware/api-error-handler';
import {
  getClinicSettings,
  updateClinicSettingsTx,
  findAllHolidays,
  findHolidayByDate,
  createHolidayTx,
  deleteHolidayTx,
} from './clinic-settings.repository';
import { UpdateClinicSettingsInput, CreateHolidayInput } from './clinic-settings.validators';

export async function getClinicSettingsDetails() {
  return await getClinicSettings();
}

export async function updateClinicSettingsDetails(
  input: UpdateClinicSettingsInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  return await prisma.$transaction(async (tx) => {
    return updateClinicSettingsTx(
      tx,
      {
        openTime: input.openTime,
        closeTime: input.closeTime,
        slotDuration: input.slotDuration,
        workingDays: input.workingDays,
      },
      {
        userId: session.id,
        email: session.email,
        ipAddress,
        userAgent,
      },
    );
  });
}

export async function getHolidaysList() {
  return await findAllHolidays();
}

export async function addClinicHoliday(
  input: CreateHolidayInput,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const existing = await findHolidayByDate(input.date);
  if (existing) {
    throw new ConflictError(`The date ${input.date} is already registered as a clinic holiday.`);
  }

  return await prisma.$transaction(async (tx) => {
    return createHolidayTx(
      tx,
      { dateStr: input.date, reason: input.reason },
      {
        userId: session.id,
        email: session.email,
        ipAddress,
        userAgent,
      },
    );
  });
}

export async function removeClinicHoliday(
  id: string,
  session: { id: string; email: string },
  ipAddress?: string,
  userAgent?: string,
) {
  const holiday = await prisma.clinicHoliday.findUnique({ where: { id } });
  if (!holiday) {
    throw new NotFoundError('Clinic holiday entry not found.');
  }

  return await prisma.$transaction(async (tx) => {
    return deleteHolidayTx(tx, id, {
      userId: session.id,
      email: session.email,
      ipAddress,
      userAgent,
    });
  });
}
