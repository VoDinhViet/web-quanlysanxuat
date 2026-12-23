import {
  addDays,
  eachDayOfInterval,
  format,
  isSunday,
  parseISO,
} from 'date-fns';

import { vnZone } from '@/lib/time';

export function addWorkDays(startDateStr: string, days: number): string {
  let day = parseISO(startDateStr, { in: vnZone });
  let remaining = Math.max(1, days);
  while (remaining > 0) {
    day = addDays(day, 1);
    if (!isSunday(day)) remaining--;
  }
  return format(day, 'yyyy-MM-dd');
}

export function countWorkDays(
  startDateStr: string,
  endDateStr: string,
): number {
  if (endDateStr <= startDateStr) return 1;

  const [, ...daysAfterStart] = eachDayOfInterval({
    start: parseISO(startDateStr, { in: vnZone }),
    end: parseISO(endDateStr, { in: vnZone }),
  });
  const workDays = daysAfterStart.filter((day) => !isSunday(day));
  return Math.max(1, workDays.length);
}

export function laterDate(firstDate: string, secondDate: string): string {
  if (firstDate > secondDate) return firstDate;
  return secondDate;
}

export type PlanScheduleItem = {
  leadtime: number;
  dueDate: string;
};

export function recalculateSchedule<T extends PlanScheduleItem>(
  items: T[],
  startDateStr: string,
  startIndex = 0,
): T[] {
  const schedule = items.slice(0, startIndex);

  for (const item of items.slice(startIndex)) {
    const previousDate = schedule.at(-1)?.dueDate ?? startDateStr;
    const fromDate = laterDate(previousDate, startDateStr);
    schedule.push({ ...item, dueDate: addWorkDays(fromDate, item.leadtime) });
  }

  return schedule;
}

export type OperationSequenceItem = {
  level: number;
  sortOrder: number;
};

export function findSequenceConflicts<
  T extends Pick<OperationSequenceItem, 'level'>,
>(items: T[]): Set<number> {
  const conflicts = new Set<number>();
  let deepestAfter = -Infinity;
  for (let i = items.length - 1; i >= 0; i--) {
    if (items[i].level < deepestAfter) conflicts.add(i);
    deepestAfter = Math.max(deepestAfter, items[i].level);
  }
  return conflicts;
}

export function buildOperationSchedule<T extends { dueDate: string | null }>(
  items: T[],
  startDateStr: string,
): (Omit<T, 'dueDate'> & PlanScheduleItem)[] {
  const schedule: (Omit<T, 'dueDate'> & PlanScheduleItem)[] = [];

  for (const item of items) {
    const previousDate = schedule.at(-1)?.dueDate ?? startDateStr;

    if (item.dueDate) {
      const savedDate = parseISO(item.dueDate, { in: vnZone });
      const dueDate = format(savedDate, 'yyyy-MM-dd');
      const leadtime = countWorkDays(previousDate, dueDate);
      schedule.push({ ...item, leadtime, dueDate });
      continue;
    }

    const fromDate = laterDate(previousDate, startDateStr);
    schedule.push({ ...item, leadtime: 1, dueDate: addWorkDays(fromDate, 1) });
  }

  return schedule;
}
