import type { DepartmentRef } from '@/lib/types/department.type';

export type Position = {
  id: string;
  code: string;
  name: string;
  department: DepartmentRef;
  employeeCount: number;
};

export type PositionRef = Pick<Position, 'id' | 'code' | 'name'>;
