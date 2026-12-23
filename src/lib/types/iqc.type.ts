import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import type { FileResource } from '@/lib/types/file.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import type { InventoryDocumentStatus } from '@/lib/types/supplier-return.type';
import type { UnitRef } from '@/lib/types/unit.type';
import type { UserRef } from '@/lib/types/user.type';

export const IqcResult = {
  PASS: 'PASS',
  FAIL: 'FAIL',
} as const;

export type IqcResult = (typeof IqcResult)[keyof typeof IqcResult];

export const iqcResultLabels: Record<IqcResult, string> = {
  [IqcResult.PASS]: 'PASS',
  [IqcResult.FAIL]: 'FAIL',
};

export const IqcDisposition = {
  CONCESSION: 'CONCESSION',
  SORT: 'SORT',
  RETURN: 'RETURN',
} as const;

export type IqcDisposition =
  (typeof IqcDisposition)[keyof typeof IqcDisposition];

export const iqcDispositionLabels: Record<IqcDisposition, string> = {
  [IqcDisposition.CONCESSION]: 'Chấp nhận đặc biệt',
  [IqcDisposition.SORT]: 'Phân loại',
  [IqcDisposition.RETURN]: 'Trả NCC',
};

export const iqcResultDescriptions: Record<IqcResult, string> = {
  [IqcResult.PASS]: 'Vật tư đạt yêu cầu chất lượng kiểm tra.',
  [IqcResult.FAIL]: 'Vật tư không đạt, cần chọn hướng xử lý bên dưới.',
};

export const iqcDispositionDescriptions: Record<IqcDisposition, string> = {
  [IqcDisposition.CONCESSION]:
    'Chấp nhận dùng dù không đạt, có ghi nhận ngoại lệ.',
  [IqcDisposition.SORT]:
    'Tách riêng phần đạt (OK) và phần lỗi (NG) trong lô hàng.',
  [IqcDisposition.RETURN]: 'Trả toàn bộ lô hàng về nhà cung cấp.',
};

export const IqcStatus = {
  DRAFT: 'DRAFT',
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type IqcStatus = (typeof IqcStatus)[keyof typeof IqcStatus];

export const iqcStatusLabels: Record<IqcStatus, string> = {
  [IqcStatus.DRAFT]: 'Chưa kiểm',
  [IqcStatus.PENDING]: 'Chờ xử lý',
  [IqcStatus.IN_PROGRESS]: 'Chờ trả NCC',
  [IqcStatus.COMPLETED]: 'Hoàn thành',
  [IqcStatus.CANCELLED]: 'Đã hủy',
};

export const iqcStatusDescriptions: Record<IqcStatus, string> = {
  [IqcStatus.DRAFT]: 'Đã tạo, chờ QC nhập kết quả kiểm tra',
  [IqcStatus.PENDING]: 'FAIL, đang chờ chọn hướng xử lý',
  [IqcStatus.IN_PROGRESS]: 'Đang chờ trả hàng về NCC',
  [IqcStatus.COMPLETED]: 'Đã hoàn tất kiểm tra (PASS hoặc đã xử lý xong)',
  [IqcStatus.CANCELLED]: 'Phiếu nhập kho nguồn đã bị hủy',
};

export type Iqc = {
  id: string;
  code: string;
  inventoryReceipt: { id: string; code: string } | null;
  purchaseOrder: { id: string; code: string } | null;
  supplier: SupplierRef | null;
  partner: BusinessPartnerRef | null;
  itemCode: string;
  itemName: string;
  item: { id: string; code: string; name: string; unit: UnitRef } | null;
  quantity: number;
  inspectionDate: string;
  result: IqcResult | null;
  disposition: IqcDisposition | null;
  status: IqcStatus;
  reason: string | null;
  note: string | null;
  createdAt: string;
};

export type QcFile = {
  id: string;
  kind: 'QC_EVIDENCE' | 'DISPOSITION_EVIDENCE';
  file: FileResource;
};

export type IqcDetail = Iqc & {
  resultNote: string | null;
  qcEvidence: QcFile[];
  okQty: number | null;
  ngQty: number | null;
  dispositionNote: string | null;
  dispositionEvidence: QcFile[];
  supplierReturn: {
    id: string;
    code: string;
    status: InventoryDocumentStatus;
  } | null;
  confirmerBy: UserRef | null;
  confirmedAt: string | null;
  resolverBy: UserRef | null;
  resolvedAt: string | null;
  creatorBy: UserRef | null;
  updatedAt: string;
};

export type IqcStats = {
  total: number;
  notInspected: number;
  pass: number;
  fail: number;
  pending: number;
  waitingReturn: number;
  completed: number;
  cancelled: number;
};
