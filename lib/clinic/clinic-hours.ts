export interface ClinicSettings {
  openTime: string;
  closeTime: string;
  slotDuration: number;
  workingDays: number[];
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const DAY_JSONLD = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const CLINIC_HOURS_FALLBACK: Readonly<ClinicSettings> = {
  openTime: '09:00',
  closeTime: '19:00',
  slotDuration: 30,
  workingDays: [1, 2, 3, 4, 5, 6],
};

export function formatTime12(hhmm: string): string {
  const [hourRaw, minuteRaw] = hhmm.split(':');
  const hour = Number(hourRaw);
  const minute = Number(minuteRaw ?? 0);
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const minuteLabel = minute > 0 ? `:${String(minute).padStart(2, '0')}` : '';
  return `${hour12}${minuteLabel} ${period}`;
}

export function formatWorkingDaysLabel(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  if (sorted.length === 0) return 'Closed';

  const ranges: Array<[number, number]> = [];
  let start = sorted[0];
  let prev = sorted[0];

  for (let i = 1; i <= sorted.length; i += 1) {
    const current = sorted[i];
    if (current === prev + 1) {
      prev = current;
      continue;
    }
    ranges.push([start, prev]);
    start = current;
    prev = current;
  }

  return ranges
    .map(([from, to]) => (from === to ? DAY_LABELS[from] : `${DAY_LABELS[from]}–${DAY_LABELS[to]}`))
    .join(', ');
}

export interface ClinicHoursSummary {
  daysLabel: string;
  hoursLabel: string;
  hours24: string;
}

export function buildClinicHoursSummary(settings: ClinicSettings): ClinicHoursSummary {
  return {
    daysLabel: formatWorkingDaysLabel(settings.workingDays),
    hoursLabel: `${formatTime12(settings.openTime)} – ${formatTime12(settings.closeTime)}`,
    hours24: `${settings.openTime} – ${settings.closeTime}`,
  };
}

export const CLINIC_HOURS_DEFAULT: ClinicHoursSummary =
  buildClinicHoursSummary(CLINIC_HOURS_FALLBACK);

export function workingDayJsonLd(settings: ClinicSettings) {
  return settings.workingDays.map((day) => ({
    '@type': 'OpeningHoursSpecification' as const,
    dayOfWeek: DAY_JSONLD[day],
    opens: settings.openTime,
    closes: settings.closeTime,
  }));
}
