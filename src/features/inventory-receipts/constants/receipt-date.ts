import { format, startOfDay, subDays } from 'date-fns';

import { vnZone } from '@/lib/time';

// Phải khớp `MAX_RECEIPT_BACKDATE_DAYS` ở backend (`inventory-receipts.service.ts`).
export const MAX_RECEIPT_BACKDATE_DAYS = 7;

export const RECEIPT_DATE_OUT_OF_RANGE_MESSAGE = `Ngày nhập chỉ được từ ${MAX_RECEIPT_BACKDATE_DAYS} ngày trước đến hôm nay`;

// Khoảng ngày chứng từ cho phép của phiếu nhập, dạng `yyyy-MM-dd` theo giờ Việt Nam; `max` cũng là
// "hôm nay" — ngày mặc định của mọi form tạo phiếu.
export function getReceiptDateRange(): { min: string; max: string } {
  const today = startOfDay(new Date(), { in: vnZone });

  return {
    min: format(subDays(today, MAX_RECEIPT_BACKDATE_DAYS), 'yyyy-MM-dd'),
    max: format(today, 'yyyy-MM-dd'),
  };
}
