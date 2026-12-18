import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import type { FileResource } from '@/lib/types/file.type';
import type { UnitRef } from '@/lib/types/unit.type';

/** The line's kind comes from the linked item's type: `FG` is a product nested in this one (labelled
 *  just "Sản phẩm"), `SUPPLY` a supply. */
export type BomLineType = 'FG' | 'SUPPLY';

export const bomLineTypeLabels: Record<BomLineType, string> = {
  FG: 'Sản phẩm',
  SUPPLY: 'Vật tư',
};

/** Who provides goods: bought by the company, or supplied by the customer. Shared by BOM lines,
 *  job nodes and inventory receipts. */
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

/** Mirrors the backend's BomLineRes (`GET /items/:itemId/bom`): one flat line of a product's BOM.
 *  `productOperationId` is the product's own step where the line is used; null means unassigned.
 *  `hasBom` tells whether a product line has lines of its own to expand. `suppliedBy` is null on
 *  product lines. */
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

/** Mirrors the backend's ProductUsingItemRes (`GET /items/:itemId/used-in`): a product whose own
 *  BOM lists the item directly. */
export type ProductUsingItem = {
  bomLineId: string;
  productId: string;
  code: string;
  revision: string;
  name: string;
  partner: BusinessPartnerRef | null;
  quantity: number;
};
