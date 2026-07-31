export function formatAppointmentDate(
  dateString: string | null | undefined,
  locale = 'en-US',
  options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  },
): string {
  if (!dateString) return '';
  // Parse YYYY-MM-DD as local time to avoid the UTC-midnight day-shift in
  // browsers with a negative UTC offset.
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
  if (!match) return new Date(dateString).toLocaleDateString(locale, options);
  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return date.toLocaleDateString(locale, options);
}
