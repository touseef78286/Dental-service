// Shared PKT (Asia/Karachi) timestamp formatting.
// Timestamps are stored in UTC in the database; the UI renders them in PKT.

export interface PktParts {
  date: string;
  time: string;
}

export function formatPkt(date: Date | string): PktParts {
  const d = new Date(date);
  const dateStr = d.toLocaleDateString('en-US', {
    timeZone: 'Asia/Karachi',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeStr = d.toLocaleTimeString('en-US', {
    timeZone: 'Asia/Karachi',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return { date: dateStr, time: timeStr };
}

export function formatPktFull(date: Date | string): string {
  const { date: dateStr, time } = formatPkt(date);
  return `${dateStr} • ${time}`;
}

export const PKT_OFFSET_HOURS = 5;

const PKT_OFFSET_MS = PKT_OFFSET_HOURS * 60 * 60 * 1000;

/**
 * Converts a `YYYY-MM-DD` date (interpreted in PKT) to inclusive UTC bounds.
 * A PKT calendar day starts at 00:00 PKT = 19:00 UTC the previous day, so a
 * plain `T00:00:00.000Z` boundary would drop records created during PKT
 * hours 00:00–04:59.
 */
export function pktDateToUtcBounds(dateStr: string): { gte: Date; lte: Date } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return null;
  const [, y, m, d] = match;
  const gte = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)) - PKT_OFFSET_MS);
  const lte = new Date(
    Date.UTC(Number(y), Number(m) - 1, Number(d), 23, 59, 59, 999) - PKT_OFFSET_MS,
  );
  return { gte, lte };
}
