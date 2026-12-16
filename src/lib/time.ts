import { tz } from '@date-fns/tz';
import { endOfDay, isValid, parseISO } from 'date-fns';

// The ERP is only used in Vietnam, and date-fns has no default zone, so every parse, "now" and
// format pins this zone: `parseISO(value, { in: vnZone })`, `format(date, pattern, { in: vnZone })`,
// `vnZone(Date.now())`. Without it the server (TZ=UTC in a container) and the browser (+07:00)
// print the same ISO string as different text, React discards the server HTML and re-renders on
// every F5 (hydration mismatch).
export const vnZone = tz('Asia/Ho_Chi_Minh');

// The stock lists filter `asOfDate` with `lte`, so a picked "yyyy-MM-dd" has to be sent as the last
// instant of that Vietnam day; bare, it parses as UTC midnight and drops that day's transactions.
export function toEndOfDayUtcIso(value: string): string {
  const endOfVnDay = endOfDay(parseISO(value, { in: vnZone }));

  if (!isValid(endOfVnDay)) {
    throw new Error('Invalid asOfDate');
  }

  return new Date(endOfVnDay).toISOString();
}
