import type { FileResource } from '@/lib/types/file.type';
import type { QcFile } from '@/lib/types/iqc.type';
import { IqcResult } from '@/lib/types/iqc.type';
import type { ItemRef } from '@/lib/types/item.type';
import type { NcrProductionAction, NcrRef } from '@/lib/types/ncr.type';
import type { UnitRef } from '@/lib/types/unit.type';
import type { UserRef } from '@/lib/types/user.type';

export const OqcStatus = {
  DRAFT: 'DRAFT',
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
} as const;

export type OqcStatus = (typeof OqcStatus)[keyof typeof OqcStatus];

export const oqcStatusLabels: Record<OqcStatus, string> = {
  [OqcStatus.DRAFT]: 'Chờ kiểm',
  [OqcStatus.PENDING]: 'FAIL - chờ xử lý',
  [OqcStatus.IN_PROGRESS]: 'Đang rework',
  [OqcStatus.COMPLETED]: 'Đã QC',
};

export const oqcStatusDescriptions: Record<OqcStatus, string> = {
  [OqcStatus.DRAFT]: 'Đã tạo, chờ QC nhập kết quả kiểm tra',
  [OqcStatus.PENDING]:
    'FAIL, chưa chọn hướng xử lý — QC lấy mẫu lại và xác nhận lại trên cùng phiếu',
  [OqcStatus.IN_PROGRESS]:
    'FAIL, đã chọn xử lý REWORK — trả xưởng sửa lại, QC lấy mẫu lại và xác nhận lại trên cùng phiếu tới khi PASS',
  [OqcStatus.COMPLETED]:
    'PASS, hoặc FAIL đã ACCEPT/SCRAP — đã khoá vĩnh viễn, mở khoá nhập kho thành phẩm cho lô này',
};

export const OqcDisposition = {
  ACCEPT: 'ACCEPT',
  REWORK: 'REWORK',
  SCRAP: 'SCRAP',
  SORT: 'SORT',
} as const;

export type OqcDisposition =
  (typeof OqcDisposition)[keyof typeof OqcDisposition];

export const oqcDispositionLabels: Record<OqcDisposition, string> = {
  [OqcDisposition.ACCEPT]: 'Chấp nhận đặc biệt',
  [OqcDisposition.REWORK]: 'Trả xưởng sửa lại',
  [OqcDisposition.SCRAP]: 'Loại bỏ (Scrap)',
  [OqcDisposition.SORT]: 'Sàng lọc OK/NG',
};

export const oqcResultDescriptions: Record<IqcResult, string> = {
  [IqcResult.PASS]: 'Lô thành phẩm đạt yêu cầu, được phép nhập kho.',
  [IqcResult.FAIL]: 'Lô thành phẩm không đạt — chọn hướng xử lý bên dưới.',
};

export const splitDispositions: readonly OqcDisposition[] = [
  OqcDisposition.SORT,
  OqcDisposition.ACCEPT,
];

export const oqcDispositionDescriptions: Record<OqcDisposition, string> = {
  [OqcDisposition.ACCEPT]:
    'Chấp nhận có ngoại lệ: phần OK nhập tồn OK, phần NG nhập tồn NG (vẫn xuất được).',
  [OqcDisposition.REWORK]:
    'Trả xưởng sửa lại, QC kiểm lại trên cùng phiếu này tới khi PASS.',
  [OqcDisposition.SCRAP]:
    'Loại bỏ hẳn lô hàng — giải phóng lại quota lô của công đoạn.',
  [OqcDisposition.SORT]:
    'Sàng lọc lô: phần OK nhập kho, phần NG tự sinh NCR nội bộ để xử lý.',
};

export type Oqc = {
  id: string;
  code: string;
  productionJob: { id: string; code: string };
  orderCode: string | null;
  buyerPoNo: string | null;
  ncrAction: NcrProductionAction | null;
  operation: { code: string; name: string };
  bomItem: { code: string; name: string };
  item: ItemRef;
  unit: UnitRef;
  quantity: number;
  inspectionDate: string;
  result: IqcResult | null;
  status: OqcStatus;
  disposition: OqcDisposition | null;
  ncr?: NcrRef | null;
  spawnedNcrs?: NcrRef[];
  revision?: string | null;
  image?: FileResource | null;
};

export type OqcDetail = Omit<Oqc, 'ncrAction'> & {
  item: { id: string; code: string; name: string };
  creatorBy: UserRef | null;
  createdAt: string;
  resultNote: string | null;
  dispositionNote: string | null;
  okQty: number | null;
  ngQty: number | null;
  files: QcFile[];
  confirmerBy: UserRef | null;
  confirmedAt: string | null;
  resolverBy: UserRef | null;
  resolvedAt: string | null;
};
