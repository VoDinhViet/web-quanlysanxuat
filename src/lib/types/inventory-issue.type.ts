import type { FileResource } from '@/lib/types/file.type';
import type { ItemRef } from '@/lib/types/item.type';
import type { StockQualityStatus } from '@/lib/types/stock-quality.type';
import type { UnitRef } from '@/lib/types/unit.type';

export const InventoryIssueStatus = {
  DRAFT: 'DRAFT',
  POSTED: 'POSTED',
  CANCELLED: 'CANCELLED',
} as const;

export type InventoryIssueStatus =
  (typeof InventoryIssueStatus)[keyof typeof InventoryIssueStatus];

export const inventoryIssueStatusLabels: Record<InventoryIssueStatus, string> =
  {
    [InventoryIssueStatus.DRAFT]: 'Nháp',
    [InventoryIssueStatus.POSTED]: 'Đã xuất kho',
    [InventoryIssueStatus.CANCELLED]: 'Đã huỷ',
  };

export const inventoryIssueStatusDescriptions: Record<
  InventoryIssueStatus,
  string
> = {
  [InventoryIssueStatus.DRAFT]: 'Phiếu đang soạn, chưa đụng tồn kho.',
  [InventoryIssueStatus.POSTED]:
    'Đã ghi sổ, tồn kho đã cập nhật — phiếu bất biến từ đây.',
  [InventoryIssueStatus.CANCELLED]: 'Phiếu đã bị huỷ.',
};

export const InventoryIssueType = {
  PRODUCTION: 'PRODUCTION',
  SALES: 'SALES',
  RETURN: 'RETURN',
} as const;

export type InventoryIssueType =
  (typeof InventoryIssueType)[keyof typeof InventoryIssueType];

export const inventoryIssueTypeLabels: Record<InventoryIssueType, string> = {
  [InventoryIssueType.PRODUCTION]: 'Sản xuất',
  [InventoryIssueType.SALES]: 'Bán hàng',
  [InventoryIssueType.RETURN]: 'Trả hàng',
};

export type InventoryIssueUserRef = {
  id: string;
  code: string;
  fullName: string;
};

export type InventoryIssueProductionOrderRef = {
  id: string;
  code: string | null;
};

export type InventoryIssueProductionJobRef = {
  id: string;
  code: string | null;
};

export type InventoryIssueDepartmentRef = {
  id: string;
  code: string;
  name: string;
};

export type InventoryIssueItem = {
  id: string;
  item: ItemRef;
  unit: UnitRef;
  quantity: number;
  qualityStatus: StockQualityStatus;
  orderItemId: string | null;
  note: string | null;
};

export type InventoryIssueRequisitionRef = {
  id: string;
  code: string;
};

export type InventoryIssueOutboundOrderRef = {
  id: string;
  code: string;
  partner: { id: string; code: string; name: string };
};

export type InventoryIssue = {
  id: string;
  code: string;
  issueType: InventoryIssueType;
  status: InventoryIssueStatus;
  issueDate: string;
  requisition: InventoryIssueRequisitionRef | null;
  outboundOrder: InventoryIssueOutboundOrderRef | null;
  productionOrder: InventoryIssueProductionOrderRef | null;
  productionJob: InventoryIssueProductionJobRef | null;
  department: InventoryIssueDepartmentRef | null;
  requesterBy: InventoryIssueUserRef | null;
  note: string | null;
  poOrReason: string | null;
  items: InventoryIssueItem[];
  posterBy: InventoryIssueUserRef | null;
  postedAt: string | null;
  creatorBy: InventoryIssueUserRef | null;
  createdAt: string;
  updatedAt: string;
};

export type InventoryIssueDetail = InventoryIssue & {
  postNote: string | null;
  files: FileResource[];
};
