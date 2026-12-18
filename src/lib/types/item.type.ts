import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import type { FileResource } from '@/lib/types/file.type';
import type { UnitRef } from '@/lib/types/unit.type';

export enum ItemStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export const itemStatusLabels: Record<ItemStatus, string> = {
  [ItemStatus.ACTIVE]: 'Đang sử dụng',
  [ItemStatus.INACTIVE]: 'Ngừng sử dụng',
};

/** Mirrors the backend's ItemType, narrowed to the one value this feature ever
 *  sends/filters on — FG (thành phẩm) is a product with its own BOM, and can be a
 *  line inside another product's BOM. The backend's other value, SUPPLY
 *  (vật tư), is a different domain concept (supplies feature) and never appears on
 *  an `Item`. */
export enum ItemType {
  FG = 'FG',
}

export const itemTypeLabels: Record<ItemType, string> = {
  [ItemType.FG]: 'Thành phẩm',
};

/** Mirrors the backend's ItemRefRes — a lightweight {id, code, name} ref,
 *  used both for the `clonedFrom` relation and by other domains' BOM/order
 *  snapshots that reference an item. */
export type ItemRef = {
  id: string;
  code: string;
  revision: string;
  name: string;
  unit?: UnitRef;
};

/** A sales order, production order or job that still uses an item. */
export type BlockingDocument = {
  id: string;
  code: string;
};

/** Mirrors the backend's ItemDeleteBlockersRes: up to 20 of each kind; all empty means deletable. */
export type ItemDeleteBlockers = {
  products: ItemRef[];
  orders: BlockingDocument[];
  productionOrders: BlockingDocument[];
  productionJobs: BlockingDocument[];
};

/** Mirrors the backend's nested creator relation (UserRefRes). */
export type ItemCreator = {
  id: string;
  code: string;
  fullName: string;
};

/** Mirrors the backend's ItemFileRes — one row of the item's attached-documents
 *  list (item_files), distinct from the single `image` field. */
export type ItemFile = {
  id: string;
  file: FileResource;
};

/**
 * Mirrors the backend's ItemRes/ItemDetailRes (GET /api/items,
 * GET /api/items/:id) narrowed to the fields this feature (FG only) reads.
 * The backend also returns a set of SUPPLY-only fields (supplier, minStock,
 * supplyGrade, technicalStandard, dimensions, specificWeight, colorSurface,
 * description, origin, leadTime) that are always null/default on a FG row
 * — omitted here since this feature never reads or writes them.
 */
export type Item = {
  id: string;
  code: string;
  revision: string;
  name: string;
  type: ItemType;
  image: FileResource | null;
  status: ItemStatus;
  note: string | null;
  unit: UnitRef;
  partner: BusinessPartnerRef | null;
  // The item this one was cloned from (POST /:id/copy); null for an
  // originally-created item.
  clonedFrom: ItemRef | null;
  creator: ItemCreator | null;
  files: ItemFile[];
  // false: the BOM was converted from Parts and is not reviewed yet; its orders cannot be approved.
  isBomConfirmed: boolean;
  createdAt: string;
  updatedAt: string;
};

// Mirrors the backend's ItemIssueRes (GET /api/items/:itemId/issues,
// paginated, `q` filters code/name) — "Thành phần vật tư" tab: every SUPPLY
// this product consumes through its BOM and its nested products, one entry
// per supply (no per-line `id`/`sortOrder`/`note`, see BomLine in
// bom-line.type.ts for the lines).
//
// `requiredQty` is the exploded amount for 1 unit of the root item —
// multiplied cumulatively through every enclosing product's quantity,
// then summed across occurrences; `purchasedQty` and `partnerSuppliedQty`
// split it by who supplies the line. Same field name as
// the production-job supply demand (`ProductionJobIssue.requiredQty`,
// see production-job.type.ts) — same concept, different seed (1 unit of
// the root item here vs. the Job quantity there). Named `*Issue` to match
// that Job-side concept, not the unrelated `Supply` type (supply.type.ts,
// the SUPPLY master-data shape) or `inventory-issues` (real stock-issue
// documents) — deliberate, not a typo.
export type ItemIssue = {
  itemId: string;
  code: string;
  name: string;
  unit: UnitRef;
  image: FileResource | string | null;
  purchasedQty: number;
  partnerSuppliedQty: number;
  requiredQty: number;
};
