import type { DepartmentRef } from '@/lib/types/department.type';

/** Mirrors the backend's position rows (GET /api/positions). `employeeCount` is the number of
 *  staff currently assigned this position — shown on the department detail screen and linked
 *  through to the filtered Nhân sự list. */
export type Position = {
  id: string;
  code: string;
  name: string;
  department: DepartmentRef;
  employeeCount: number;
};

/** The position nested inside a user — no department or head count. */
export type PositionRef = Pick<Position, 'id' | 'code' | 'name'>;
