import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import type { FileResource } from '@/lib/types/file.type';
import type { IqcResult } from '@/lib/types/iqc.type';
import type { ItemRef } from '@/lib/types/item.type';
import type { OqcStatus } from '@/lib/types/oqc.type';
import type { ProductionOrderStatus } from '@/lib/types/production-order.type';
import type { UserRef } from '@/lib/types/user.type';

export const NcrType = {
  INTERNAL: 'INTERNAL',
  PARTNER: 'PARTNER',
} as const;

export type NcrType = (typeof NcrType)[keyof typeof NcrType];

export const ncrTypeLabels: Record<NcrType, string> = {
  [NcrType.INTERNAL]: 'NCR-NB (nội bộ)',
  [NcrType.PARTNER]: 'NCR-KH (khách hàng)',
};

export const ncrTypeDescriptions: Record<NcrType, string> = {
  [NcrType.INTERNAL]: 'Lỗi phát hiện trong nội bộ xưởng, trước khi giao hàng.',
  [NcrType.PARTNER]: 'Khách hàng phản hồi lỗi sau khi nhận hàng.',
};

export const NcrOriginType = {
  OQC: 'OQC',
  RECEIPT: 'RECEIPT',
  MANUAL: 'MANUAL',
  OPERATION: 'OPERATION',
} as const;

export type NcrOriginType = (typeof NcrOriginType)[keyof typeof NcrOriginType];

export const ncrOriginTypeLabels: Record<NcrOriginType, string> = {
  [NcrOriginType.OQC]: 'Từ OQC sàng lọc',
  [NcrOriginType.RECEIPT]: 'Từ phiếu nhập kho đếm thiếu',
  [NcrOriginType.MANUAL]: 'Tạo tay',
  [NcrOriginType.OPERATION]: 'Từ công đoạn sản xuất',
};

export const NcrStatus = {
  OPEN: 'OPEN',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  IN_PROGRESS: 'IN_PROGRESS',
  PENDING_QC: 'PENDING_QC',
  CLOSED: 'CLOSED',
  REJECTED: 'REJECTED',
} as const;

export type NcrStatus = (typeof NcrStatus)[keyof typeof NcrStatus];

export const ncrStatusLabels: Record<NcrStatus, string> = {
  [NcrStatus.OPEN]: 'Chờ phân tích',
  [NcrStatus.PENDING_APPROVAL]: 'Chờ duyệt',
  [NcrStatus.APPROVED]: 'Đã duyệt',
  [NcrStatus.IN_PROGRESS]: 'Đang xử lý',
  [NcrStatus.PENDING_QC]: 'Chờ OQC lại',
  [NcrStatus.CLOSED]: 'Đã đóng',
  [NcrStatus.REJECTED]: 'Không duyệt',
};

export const NcrProductionAction = {
  REWORK: 'REWORK',
  REMAKE: 'REMAKE',
} as const;

export type NcrProductionAction =
  (typeof NcrProductionAction)[keyof typeof NcrProductionAction];

export const ncrProductionActionLabels: Record<NcrProductionAction, string> = {
  [NcrProductionAction.REWORK]: 'Sửa chữa',
  [NcrProductionAction.REMAKE]: 'Làm mới',
};

export function formatNcrJobMarker(action: NcrProductionAction): string {
  return `(${ncrProductionActionLabels[action].toLocaleLowerCase('vi')})`;
}

export const NcrCostKind = {
  MATERIAL: 'MATERIAL',
  LABOR: 'LABOR',
  OUTSOURCING: 'OUTSOURCING',
  OTHER: 'OTHER',
} as const;

export type NcrCostKind = (typeof NcrCostKind)[keyof typeof NcrCostKind];

export const ncrCostKindLabels: Record<NcrCostKind, string> = {
  [NcrCostKind.MATERIAL]: 'Vật tư',
  [NcrCostKind.LABOR]: 'Nhân công',
  [NcrCostKind.OUTSOURCING]: 'Gia công ngoài',
  [NcrCostKind.OTHER]: 'Khác',
};

export type NcrDepartmentRef = {
  id: string;
  code: string;
  name: string;
};

export type Ncr = {
  id: string;
  code: string;
  type: NcrType;
  originType: NcrOriginType;
  status: NcrStatus;
  item: ItemRef;
  partner: BusinessPartnerRef | null;
  order: { id: string; code: string } | null;
  productionJob: { id: string; code: string } | null;
  productionJobOperation: { id: string; code: string; name: string } | null;
  department: NcrDepartmentRef | null;
  ngQty: number;
  reworkQty: number;
  remakeQty: number;
  specialAcceptQty: number;
  returnedQty: number;
  defectDescription: string | null;
  rootCause: string | null;
  correctiveAction: string | null;
  preventiveAction: string | null;
  rejectionReason: string | null;
  approvedAt: string | null;
  approverBy: UserRef | null;
  createdAt: string;
};

export type NcrCostLine = {
  id: string;
  kind: NcrCostKind;
  description: string;
  itemId: string | null;
  quantity: number;
  unitPrice: number;
  amount: number;
  isSuggested: boolean;
};

export type NcrProductionOrder = {
  id: string;
  code: string;
  ncrAction: NcrProductionAction;
  status: ProductionOrderStatus;
};

export const NcrLogAction = {
  CREATED: 'CREATED',
  UPDATED: 'UPDATED',
  SUBMITTED: 'SUBMITTED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  PRODUCTION_ORDER_CREATED: 'PRODUCTION_ORDER_CREATED',
  OQC_REQUESTED: 'OQC_REQUESTED',
  PENDING_QC: 'PENDING_QC',
  CLOSED: 'CLOSED',
} as const;

export type NcrLogAction = (typeof NcrLogAction)[keyof typeof NcrLogAction];

export type NcrLog = {
  id: string;
  action: NcrLogAction;
  content: string;
  performerBy: UserRef | null;
  createdAt: string;
};

export type NcrRef = {
  id: string;
  code: string;
  status: NcrStatus;
};

export type NcrOqcRef = {
  id: string;
  code: string;
  status: OqcStatus;
  result: IqcResult | null;
  quantity: number;
};

export type NcrDetail = Ncr & {
  item: ItemRef & { image: FileResource | null };
  reworkOperationIds: string[];
  costLines: NcrCostLine[];
  totalCost: number;
  productionOrders: NcrProductionOrder[];
  logs: NcrLog[];
  files: FileResource[];
  qualityInspection: NcrOqcRef | null;
  parentNcr: NcrRef | null;
  childNcrs: NcrRef[];
  reinspections: NcrOqcRef[];
};

export type NcrSummary = {
  count: number;
  totalNgQty: number;
};

export type NcrOperation = {
  operationId: string;
  code: string;
  name: string;
};
