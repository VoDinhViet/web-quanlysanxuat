import type { FileResource } from '@/lib/types/file.type';
import type { UnitRef } from '@/lib/types/unit.type';

/** Mirrors the backend's InventoryProductRes (GET /api/inventory-products) — field names match
 *  the backend 1:1 (not translated to friendlier FE names). No `type`/`supplier`/`minStock`
 *  (SUPPLY-only concepts, backend never sends them here) and no `status` — the backend deliberately
 *  doesn't classify tồn kho status on this response; nothing in this feature reads it today (FG's
 *  `minStock` is always 0, so a shortage/normal read is just `available < 0`, computable from
 *  `available` alone if a screen ever needs it). */
export type ProductInventoryItem = {
  id: string;
  code: string;
  revision: string;
  name: string;
  unit: UnitRef;
  image: Pick<FileResource, 'url' | 'thumbnailUrl'> | null;
  /** Tồn thực tế: Σ nhập − Σ xuất trên các phiếu chưa xoá */
  onHand: number;
  /** Split of `onHand` by stock compartment (`onHand = okOnHand + ngOnHand`); both ship. */
  okOnHand: number;
  ngOnHand: number;
  /** Đã giữ — Σ SL lệnh xuất hàng (DO) đang PENDING_APPROVAL/PENDING_DELIVERY. Khác
   *  `SupplyInventoryItem.reserved` (SUPPLY: Σ phiếu lãnh vật tư APPROVED) — nguồn chứng từ khác nhau. */
  reserved: number;
  /** Nhu cầu đơn hàng mở chưa có DO nào giữ */
  bomDemand: number;
  /** Tồn khả dụng = onHand − reserved − bomDemand */
  available: number;
};
