import { type Prisma } from '@prisma/client';
import { prisma } from '@lib/prisma';
import { CLINIC_HOURS_FALLBACK, type ClinicSettings } from './clinic-hours';

export async function getClinicSettings(): Promise<ClinicSettings> {
  const row = await prisma.clinicSettings.findUnique({
    where: { id: 'default' },
  });

  if (!row) {
    return { ...CLINIC_HOURS_FALLBACK };
  }

  let workingDays: number[] = [...CLINIC_HOURS_FALLBACK.workingDays];
  try {
    const parsed: unknown = JSON.parse(row.workingDays);
    if (Array.isArray(parsed) && parsed.every((v) => typeof v === 'number')) {
      workingDays = parsed as number[];
    }
  } catch {
    workingDays = [...CLINIC_HOURS_FALLBACK.workingDays];
  }

  return {
    openTime: row.openTime,
    closeTime: row.closeTime,
    slotDuration: row.slotDuration,
    workingDays,
  };
}

export async function updateClinicSettingsTx(
  tx: Prisma.TransactionClient,
  data: ClinicSettings,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const updated = await tx.clinicSettings.upsert({
    where: { id: 'default' },
    create: {
      id: 'default',
      openTime: data.openTime,
      closeTime: data.closeTime,
      slotDuration: data.slotDuration,
      workingDays: JSON.stringify(data.workingDays),
    },
    update: {
      openTime: data.openTime,
      closeTime: data.closeTime,
      slotDuration: data.slotDuration,
      workingDays: JSON.stringify(data.workingDays),
    },
  });

  await tx.auditLog.create({
    data: {
      action: 'CLINIC_SETTINGS_UPDATE',
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return updated;
}

export async function isClinicHoliday(dateStr: string): Promise<boolean> {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  const holiday = await prisma.clinicHoliday.findUnique({
    where: { date },
    select: { id: true },
  });

  return holiday !== null;
}

export async function findAllHolidays() {
  return prisma.clinicHoliday.findMany({
    orderBy: { date: 'asc' },
  });
}

export async function findHolidayByDate(dateStr: string) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return prisma.clinicHoliday.findUnique({
    where: { date },
  });
}

export async function createHolidayTx(
  tx: Prisma.TransactionClient,
  data: { dateStr: string; reason?: string },
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const [year, month, day] = data.dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  const created = await tx.clinicHoliday.create({
    data: {
      date,
      reason: data.reason || null,
    },
  });

  await tx.auditLog.create({
    data: {
      action: `CLINIC_HOLIDAY_CREATE_${data.dateStr}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return created;
}

export async function deleteHolidayTx(
  tx: Prisma.TransactionClient,
  id: string,
  auditData: { userId: string; email: string; ipAddress?: string; userAgent?: string },
) {
  const deleted = await tx.clinicHoliday.delete({
    where: { id },
  });

  const dateStr = deleted.date.toISOString().split('T')[0];

  await tx.auditLog.create({
    data: {
      action: `CLINIC_HOLIDAY_DELETE_${dateStr}`,
      userId: auditData.userId,
      email: auditData.email,
      ipAddress: auditData.ipAddress || null,
      userAgent: auditData.userAgent || null,
    },
  });

  return deleted;
}
