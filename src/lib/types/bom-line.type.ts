import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import type { FileResource } from '@/lib/types/file.type';
import type { UnitRef } from '@/lib/types/unit.type';

export type BomLineType = 'FG' | 'SUPPLY';

export const bomLineTypeLabels: Record<BomLineType, string> = {
  FG: 'Sản phẩm',
  SUPPLY: 'Vật tư',
};

export const SuppliedByParty = {
  PURCHASED: 'PURCHASED',
  PARTNER: 'PARTNER',
} as const;

export type SuppliedByParty =
  (typeof SuppliedByParty)[keyof typeof SuppliedByParty];

export const suppliedByPartyLabels: Record<SuppliedByParty, string> = {
  PURCHASED: 'Hàng công ty',
  PARTNER: 'Khách cấp',
};

export type BomLine = {
  id: string;
  type: BomLineType;
  itemId: string;
  code: string;
  revision: string;
  name: string;
  unit: UnitRef;
  image: FileResource | null;
  quantity: number;
  productOperationId: string | null;
  suppliedBy: SuppliedByParty | null;
  note: string | null;
  hasBom: boolean;
};

export type ProductUsingItem = {
  bomLineId: string;
  productId: string;
  code: string;
  revision: string;
  name: string;
  partner: BusinessPartnerRef | null;
  quantity: number;
};
