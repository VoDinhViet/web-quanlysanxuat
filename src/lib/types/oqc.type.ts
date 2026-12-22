import type { FileResource } from '@/lib/types/file.type';
import type { QcFile } from '@/lib/types/iqc.type';
import { IqcResult } from '@/lib/types/iqc.type';
import type { ItemRef } from '@/lib/types/item.type';
import type { NcrProductionAction, NcrRef } from '@/lib/types/ncr.type';
import type { UnitRef } from '@/lib/types/unit.type';
import type { UserRef } from '@/lib/types/user.type';

// OQC (kiểm chất lượng đầu ra) tái dùng IqcResult và label map của nó thẳng từ iqc.type.ts — cùng
// khái niệm domain, đã sống ở `src/lib/types` (dùng chung toàn cục theo quy ước repo), không định
// nghĩa lại. Import trực tiếp ở call site: `import { IqcResult, iqcResultLabels } from
// "@/lib/types/iqc.type"`.

// Giá trị đổi 2026-08-29 (`NOT_INSPECTED→DRAFT`, `REWORK→IN_PROGRESS`) — backend bỏ lớp dịch status,
// API giờ trả thẳng vocabulary DB (`docs/decisions/quality-schema-rename.md` ở be-quanlysanxuat, D5
// cập nhật). Không nhầm với `OqcDisposition.REWORK` bên dưới — field khác, giữ nguyên "REWORK".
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

// For OqcStatusBadge-adjacent hint text — same idiom as iqcStatusDescriptions.
export const oqcStatusDescriptions: Record<OqcStatus, string> = {
  [OqcStatus.DRAFT]: 'Đã tạo, chờ QC nhập kết quả kiểm tra',
  [OqcStatus.PENDING]:
    'FAIL, chưa chọn hướng xử lý — QC lấy mẫu lại và xác nhận lại trên cùng phiếu',
  [OqcStatus.IN_PROGRESS]:
    'FAIL, đã chọn xử lý REWORK — trả xưởng sửa lại, QC lấy mẫu lại và xác nhận lại trên cùng phiếu tới khi PASS',
  [OqcStatus.COMPLETED]:
    'PASS, hoặc FAIL đã ACCEPT/SCRAP — đã khoá vĩnh viễn, mở khoá nhập kho thành phẩm cho lô này',
};

// Cách xử lý khi `result = FAIL` — riêng của OQC, không dùng chung `IqcDisposition`
// (CONCESSION/SORT/RETURN, có khái niệm trả NCC) vì OQC là QC nội bộ sản xuất, không có NCC để trả
// hàng. `ACCEPT` — chấp nhận đặc biệt, dùng tiếp dù có lỗi. `REWORK` — trả xưởng sửa lại, phiếu vẫn
// mở (status → REWORK). `SCRAP` — loại bỏ hẳn, giải phóng lại quota lô của công đoạn. `SORT` —
// sàng lọc OK/NG: phần OK nhập kho, phần NG sinh NCR-NB; thay thế REWORK/SCRAP cho lô mới.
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

// OQC's own PASS/FAIL hint text for OqcResultCard's radio cards — `iqc.type.ts`'s
// `iqcResultDescriptions` says "Vật tư" (supply), the wrong noun on a finished-goods screen.
export const oqcResultDescriptions: Record<IqcResult, string> = {
  [IqcResult.PASS]: 'Lô thành phẩm đạt yêu cầu, được phép nhập kho.',
  [IqcResult.FAIL]: 'Lô thành phẩm không đạt — chọn hướng xử lý bên dưới.',
};

// Dispositions that must split the lot into OK / NG quantities (mirrors the backend's
// `SPLIT_DISPOSITIONS`).
export const splitDispositions: readonly OqcDisposition[] = [
  OqcDisposition.SORT,
  OqcDisposition.ACCEPT,
];

// For OqcDispositionCard's radio cards.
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

/** Mirrors the backend's PageOqcRes (GET /api/oqc) — only the fields this list screen reads.
 *  `productionJob` is guaranteed present — the backend FK it's read through
 *  (`productionJobOperationId`) can't be orphaned: once a Job's LSX is `APPROVED`, nothing can
 *  delete its Job/operation/BOM-item rows anymore. `operation`/`bomItem` are read-only snapshots
 *  off the as-used operation/BOM node this OQC lot belongs to (not stored columns — joined at read
 *  time). `orderCode` is resolved at read time (productionJob → productionOrder → order), never
 *  stored. `result` is null until the first confirm. */
export type Oqc = {
  id: string;
  code: string;
  productionJob: { id: string; code: string };
  orderCode: string | null;
  /** Số PO của khách (orders.buyerPoNo); `orderCode` là mã SO nội bộ. */
  buyerPoNo: string | null;
  // LSX phụ từ NCR: REWORK (sửa chữa) / REMAKE (làm mới); null = Job từ LSX đơn hàng.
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
  /** NCR mà phiếu này là OQC lại; null = lô kiểm thường. */
  ncr?: NcrRef | null;
  /** NCR sinh ra từ phiếu này khi sàng lọc có SL NG. */
  spawnedNcrs?: NcrRef[];
  revision?: string | null;
  image?: FileResource | null;
};

/** Mirrors the backend's OqcRes (GET /api/oqc/:oqcId) — adds the confirm fields over `Oqc`,
 *  all null until `POST /oqc/:oqcId/confirm` runs. The server-derived PASS/FAIL is deliberately
 *  not modeled here — `result` is chosen by QC, not server-computed.
 *  `disposition`/`dispositionNote` (the latter only) only ever set when `result = FAIL` (DB check
 *  constraint). `status === COMPLETED` locks the sheet permanently (no un-complete route exists) —
 *  `REWORK` stays open for re-confirm. `files` is the latest attempt's evidence — both kinds
 *  (`QC_EVIDENCE`/`DISPOSITION_EVIDENCE`) mixed in one flat array; the screen filters by `kind`
 *  itself (unlike IQC's `IqcDetail`, which gets them pre-split as `qcEvidence`/`dispositionEvidence`).
 *  A `DISPOSITION_EVIDENCE` entry is only ever present when `result = FAIL`, same rule as
 *  `disposition`/`dispositionNote`.
 *  `item`/`creatorBy`/`createdAt` only exist on this detail response — the list response (`Oqc`
 *  above) doesn't send them, no list column reads them. `unit` is a sibling of `item`, NOT
 *  nested inside it — OQC's `item` is `ItemRefRes` (no `unit`), unlike IQC's `ItemUnitRefRes`
 *  (`unit` nested). Don't copy IQC's `item.unit` shape here again. `ncrAction` is list-only:
 *  OqcRes doesn't send it. */
export type OqcDetail = Omit<Oqc, 'ncrAction'> & {
  item: { id: string; code: string; name: string };
  creatorBy: UserRef | null;
  createdAt: string;
  resultNote: string | null;
  dispositionNote: string | null;
  /** Only set when `disposition` is one of `splitDispositions`. */
  okQty: number | null;
  ngQty: number | null;
  files: QcFile[];
  confirmerBy: UserRef | null;
  confirmedAt: string | null;
  resolverBy: UserRef | null;
  resolvedAt: string | null;
};
