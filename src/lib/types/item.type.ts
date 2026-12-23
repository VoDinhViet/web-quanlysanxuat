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

export enum ItemType {
  FG = 'FG',
}

export const itemTypeLabels: Record<ItemType, string> = {
  [ItemType.FG]: 'Thành phẩm',
};

export type ItemRef = {
  id: string;
  code: string;
  revision: string;
  name: string;
  unit?: UnitRef;
};

export type BlockingDocument = {
  id: string;
  code: string;
};

export type ItemDeleteBlockers = {
  products: ItemRef[];
  orders: BlockingDocument[];
  productionOrders: BlockingDocument[];
  productionJobs: BlockingDocument[];
};

export type ItemCreator = {
  id: string;
  code: string;
  fullName: string;
};

export type ItemFile = {
  id: string;
  file: FileResource;
};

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
  clonedFrom: ItemRef | null;
  creator: ItemCreator | null;
  files: ItemFile[];
  createdAt: string;
  updatedAt: string;
};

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
