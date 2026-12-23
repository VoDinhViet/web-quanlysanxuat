import { addDays, parseISO, subDays } from 'date-fns';

import { vnZone } from '@/lib/time';
import type { PurchaseLedgerApiRow } from '@/lib/types/purchase-ledger.type';
import {
  PurchaseLedgerStatus,
  PurchaseLedgerWarning,
} from '@/lib/types/purchase-ledger.type';

export function resolvePurchaseLedgerWarnings(
  row: PurchaseLedgerApiRow,
  today: Date,
): PurchaseLedgerWarning[] {
  const warnings: PurchaseLedgerWarning[] = [];
  const isActive = row.status !== PurchaseLedgerStatus.COMPLETED;
  const createdAt = parseISO(row.createdAt, { in: vnZone });
  const neededDate = parseISO(row.neededDate, { in: vnZone });

  if (isActive && row.orderedQuantity === 0 && today > addDays(createdAt, 1)) {
    warnings.push(PurchaseLedgerWarning.NO_PO);
  }
  if (isActive && today >= subDays(neededDate, 1)) {
    warnings.push(PurchaseLedgerWarning.URGENT);
  }

  return warnings;
}
