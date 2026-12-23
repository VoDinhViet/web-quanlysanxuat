import type { UserRef } from '@/lib/types/user.type';

export const OperationType = {
  INHOUSE: 'INHOUSE',
  OUTSOURCE: 'OUTSOURCE',
} as const;

export type OperationType = (typeof OperationType)[keyof typeof OperationType];

export enum OperationStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export const operationTypeLabels: Record<OperationType, string> = {
  [OperationType.INHOUSE]: 'Trong xưởng',
  [OperationType.OUTSOURCE]: 'Gia công ngoài',
};

export const operationStatusLabels: Record<OperationStatus, string> = {
  [OperationStatus.ACTIVE]: 'Đang dùng',
  [OperationStatus.INACTIVE]: 'Ngừng dùng',
};

export type OperationRef = {
  id: string;
  code: string;
  name: string;
  type: OperationType;
};

export type Operation = OperationRef & {
  note: string | null;
  status: OperationStatus;
  creatorBy: UserRef | null;
  createdAt: string;
  updatedAt: string;
};

export type ProductOperation = {
  id: string;
  sortOrder: number;
  note: string | null;
  type: OperationType;
  operation: OperationRef;
  createdAt: string;
  updatedAt: string;
};
