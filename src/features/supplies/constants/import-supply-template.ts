import type { SupplyImportKey } from '@/lib/types/supply.type';
import { supplyImportFields } from '@/lib/types/supply.type';

const headerByKey: Record<SupplyImportKey, string> = {
  code: 'Mã vật tư',
  revision: 'Phiên bản',
  name: 'Tên vật tư',
  unitCode: 'Mã đơn vị tính',
  supplierCode: 'Mã nhà cung cấp',
  partnerCode: 'Mã khách hàng',
  itemCategoryCode: 'Mã nhóm vật tư',
  minStock: 'Định mức tồn tối thiểu',
  specificWeight: 'Trọng lượng riêng',
  supplyGrade: 'Mác vật tư',
  technicalStandard: 'Tiêu chuẩn kỹ thuật',
  dimensions: 'Quy cách',
  colorSurface: 'Màu/Bề mặt',
  origin: 'Xuất xứ',
  leadTime: 'Thời gian giao hàng',
  description: 'Mô tả',
  note: 'Ghi chú',
  vatPercent: 'Thuế suất VAT mặc định (%)',
};

export const importTemplateHeaders: string[] = supplyImportFields.map(
  ({ key }) => headerByKey[key],
);

export const IMPORT_MAX_ROWS = 1000;
