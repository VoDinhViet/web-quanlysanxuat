import type { PaginatedResponse } from '@/lib/types/pagination.type';

export type HeldRequisitionType = 'PRODUCTION' | 'OTHER';

export const heldRequisitionTypeLabels: Record<HeldRequisitionType, string> = {
  PRODUCTION: 'Sản xuất',
  OTHER: 'Khác',
};

export type HeldRequisition = {
  requisitionId: string;
  code: string;
  approvedAt: string | null;
  jobCode: string | null;
  poOrReason: string | null;
  departmentName: string | null;
  creatorName: string | null;
  quantity: number;
  note: string | null;
};

export type HeldRequisitionsResult = PaginatedResponse<HeldRequisition> & {
  totalQuantity: number;
};

export const HELD_REQUISITIONS_PAGE_SIZE = 5;

export type HeldRequisitionsSearch = {
  page: number;
  limit: number;
  q?: string;
  departmentId?: string;
  type?: HeldRequisitionType;
};
