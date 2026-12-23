import type { DepartmentRef } from '@/lib/types/department.type';
import type { FileResource } from '@/lib/types/file.type';
import type { PositionRef } from '@/lib/types/position.type';
import type { RoleRef } from '@/lib/types/role.type';

export type UserRef = {
  id: string;
  code: string;
  fullName: string;
};

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export const genderLabels: Record<Gender, string> = {
  MALE: 'Nam',
  FEMALE: 'Nữ',
  OTHER: 'Khác',
};

export type EmployeeStatus = 'WORKING' | 'RESIGNED';

export const employeeStatusLabels: Record<EmployeeStatus, string> = {
  WORKING: 'Đang làm việc',
  RESIGNED: 'Đã nghỉ việc',
};

export type UserCredential = {
  id: string;
  username: string;
  email: string;
  credentialEnabled: boolean;
  role: RoleRef | null;
};

export type User = {
  id: string;
  code: string;
  fullName: string;
  gender: Gender;
  dateOfBirth: string | null;
  idNumber: string | null;
  phoneNumber: string | null;
  address: string | null;
  avatar: FileResource | null;
  department: DepartmentRef;
  position: PositionRef;
  hireDate: string;
  note: string | null;
  status: EmployeeStatus;
  credential: UserCredential | null;
  createdAt: string;
  updatedAt: string;
};

export type UserListItem = {
  id: string;
  code: string;
  fullName: string;
  gender: Gender;
  dateOfBirth: string | null;
  idNumber: string | null;
  phoneNumber: string | null;
  email: string | null;
  address: string | null;
  avatar: FileResource | null;
  department: DepartmentRef;
  position: PositionRef;
  role: RoleRef | null;
  hireDate: string;
  note: string | null;
  status: EmployeeStatus;
  createdAt: string;
  updatedAt: string;
};
