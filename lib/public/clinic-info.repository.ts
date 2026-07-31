import { getClinicSettings } from '@lib/clinic/clinic-settings.repository';
import { prisma } from '@lib/prisma';

const HOLIDAY_LOOKAHEAD_DAYS = 90;

function formatDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function getClinicInfoRow() {
  const [settings, holidays] = await Promise.all([
    getClinicSettings(),
    prisma.clinicHoliday.findMany({
      where: { date: { gte: new Date() } },
      orderBy: { date: 'asc' },
      take: HOLIDAY_LOOKAHEAD_DAYS,
      select: { date: true },
    }),
  ]);

  return {
    openTime: settings.openTime,
    closeTime: settings.closeTime,
    slotDuration: settings.slotDuration,
    workingDays: settings.workingDays,
    holidays: holidays.map((h) => formatDate(h.date)),
  };
}
