import { tz } from '@date-fns/tz';
import { endOfDay, isValid, parseISO } from 'date-fns';

export const vnZone = tz('Asia/Ho_Chi_Minh');

export function toEndOfDayUtcIso(value: string): string {
  const endOfVnDay = endOfDay(parseISO(value, { in: vnZone }));

  if (!isValid(endOfVnDay)) {
    throw new Error('Invalid asOfDate');
  }

  return new Date(endOfVnDay).toISOString();
}
