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

/**
 * Mirrors backend's OperationRefRes: the picker row (GET /operations/options) and the
 * `operation` nested in a product step. The catalog `type` here is not the step's own `type`
 * (see `ProductOperation`).
 */
export type OperationRef = {
  id: string;
  code: string;
  name: string;
  type: OperationType;
};

/** Mirrors backend's OperationRes (GET/POST/PATCH /operations) — the full catalogue record for
 * the management screen; `OperationRef` above stays the narrow ref other features embed. */
export type Operation = OperationRef & {
  note: string | null;
  status: OperationStatus;
  creatorBy: UserRef | null;
  createdAt: string;
  updatedAt: string;
};

/**
 * Mirrors backend's ProductOperationRes — one step of a product's own routing. `type` is chosen per
 * product (the same catalog operation can be Inhouse on one product and Outsource on another) —
 * it's a top-level sibling of `operation`, not nested under it.
 */
export type ProductOperation = {
  id: string;
  sortOrder: number;
  note: string | null;
  type: OperationType;
  operation: OperationRef;
  createdAt: string;
  updatedAt: string;
};
