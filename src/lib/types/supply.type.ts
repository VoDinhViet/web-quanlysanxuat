import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import type { FileResource } from '@/lib/types/file.type';
import type { ItemStatus } from '@/lib/types/item.type';
import type { ItemCategoryRef } from '@/lib/types/item-category.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import type { UnitRef } from '@/lib/types/unit.type';

export type Supply = {
  id: string;
  code: string;
  name: string;
  status: ItemStatus;
  unit: UnitRef;
  partner: BusinessPartnerRef | null;
  image: FileResource | null;
  onHand?: number;
  note: string | null;
  supplier: SupplierRef | null;
  itemCategory: ItemCategoryRef | null;
  minStock: number;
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
  optionalHeader?: boolean;
};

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

export type SupplyImportPreviewRow = {
  rowNumber: number;
  values: Record<SupplyImportKey, string>;
};
