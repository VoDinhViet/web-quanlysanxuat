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

export type DepartmentRef = Pick<Department, 'id' | 'code' | 'name'>;
