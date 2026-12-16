/** Mirrors the backend's department rows (GET /api/departments) — `positionCount`/
 *  `employeeCount` are the aggregate counts the list table's "Chức vụ"/"Nhân sự" columns and
 *  the detail page's stat tiles need; the backend includes them on every row, not just the
 *  single-department fetch. */
export type Department = {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  positionCount: number;
  employeeCount: number;
};

/** The department nested inside a position (GET /api/positions) — no counts or timestamps. */
export type DepartmentRef = Pick<Department, 'id' | 'code' | 'name'>;
