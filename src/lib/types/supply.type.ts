import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import type { FileResource } from '@/lib/types/file.type';
import type { ItemStatus } from '@/lib/types/item.type';
import type { ItemCategoryRef } from '@/lib/types/item-category.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import type { UnitRef } from '@/lib/types/unit.type';

// Vật tư (SUPPLY) is a `type = "SUPPLY"` row of the backend's `items` table (products+supplies merged,
// see be-quanlysanxuat/docs/decisions/items-merge.md) — this feature never sends/reads `type`
// itself (the server function always fixes it to "SUPPLY"). Status is `ItemStatus` from
// item.type.ts (ACTIVE/INACTIVE) — no separate `SupplyStatus` enum; a status this feature
// shares 1:1 with `products` doesn't need its own name. Import `ItemStatus`/`itemStatusLabels`
// directly from `@/lib/types/item.type` at call sites.

/** Mirrors the backend's SupplyResDto (GET /api/items?type=SUPPLY, GET /api/items/:id) narrowed to
 *  the SUPPLY-only fields this feature reads — `id`/`code`/`name`/`status`/`unit`/`partner`/`image`/
 *  `note` are shared with FG (see `Item` in item.type.ts); `supplier`/`minStock`/8 extended
 *  fields below are always null/default on a non-SUPPLY row and only meaningful here.
 *  `itemCategory` is the user-managed nhóm vật tư (optional). No `type` (INTERNAL/PARTNER) — dropped
 *  when products+supplies merged into `items` (ownership giờ suy từ `partnerId` có set hay không). No
 *  `attachments` — `supply_attachments` was dropped too, only `image` remains. */
export type Supply = {
  id: string;
  code: string;
  name: string;
  status: ItemStatus;
  unit: UnitRef;
  partner: BusinessPartnerRef | null;
  image: FileResource | null;
  /** Tồn thực tế (gộp mọi kho) — chỉ có khi gọi danh sách với `withOnHand`. */
  onHand?: number;
  note: string | null;
  supplier: SupplierRef | null;
  itemCategory: ItemCategoryRef | null;
  /** Định mức tồn tối thiểu — quyết định badge Bình thường/Cảnh báo ở màn Tồn kho vật tư. */
  minStock: number;
  /** Default VAT rate, copied onto the order line when a quotation is approved. */
  vatPercent: number;
  supplyGrade: string | null;
  technicalStandard: string | null;
  dimensions: string | null;
  specificWeight: number | null;
  colorSurface: string | null;
  description: string | null;
  origin: string | null;
  leadTime: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SupplyImportKey =
  | 'code'
  | 'revision'
  | 'name'
  | 'unitCode'
  | 'supplierCode'
  | 'partnerCode'
  | 'itemCategoryCode'
  | 'minStock'
  | 'specificWeight'
  | 'supplyGrade'
  | 'technicalStandard'
  | 'dimensions'
  | 'colorSurface'
  | 'origin'
  | 'leadTime'
  | 'description'
  | 'note'
  | 'vatPercent';

export type SupplyImportField = {
  key: SupplyImportKey;
  label: string;
  required?: boolean;
  // Added after the first template, so a file without this column is still accepted.
  optionalHeader?: boolean;
};

/** Column order mirrors the backend's ITEM_IMPORT_FIELDS (the Excel template). */
export const supplyImportFields: SupplyImportField[] = [
  { key: 'code', label: 'Mã vật tư', required: true },
  { key: 'revision', label: 'Phiên bản' },
  { key: 'name', label: 'Tên vật tư', required: true },
  { key: 'unitCode', label: 'Mã ĐVT', required: true },
  { key: 'supplierCode', label: 'Mã NCC' },
  { key: 'partnerCode', label: 'Mã khách hàng' },
  { key: 'itemCategoryCode', label: 'Mã nhóm VT' },
  { key: 'minStock', label: 'Tồn tối thiểu' },
  { key: 'specificWeight', label: 'Trọng lượng riêng' },
  { key: 'supplyGrade', label: 'Mác vật tư' },
  { key: 'technicalStandard', label: 'Tiêu chuẩn' },
  { key: 'dimensions', label: 'Quy cách' },
  { key: 'colorSurface', label: 'Màu/Bề mặt' },
  { key: 'origin', label: 'Xuất xứ' },
  { key: 'leadTime', label: 'Thời gian giao' },
  { key: 'description', label: 'Mô tả' },
  { key: 'note', label: 'Ghi chú' },
  { key: 'vatPercent', label: 'Thuế suất VAT (%)', optionalHeader: true },
];

export type SupplyImportCellErrors = Partial<Record<SupplyImportKey, string>>;

/** One editable row of the import preview; every cell is kept as the raw string the user sees. */
export type SupplyImportPreviewRow = {
  rowNumber: number;
  values: Record<SupplyImportKey, string>;
};
