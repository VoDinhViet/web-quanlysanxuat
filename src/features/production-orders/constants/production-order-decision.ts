import type { UpdateProductionOrderSchema } from '@/features/production-orders/schemas/update-production-order.schema';
import type {
  ProductionOrderDetail,
  ProductionOrderDetailItem,
} from '@/lib/types/production-order.type';

// Form values for the accepted NG of a saved line: only the active mode is set.
export function toAcceptedNgFormValues(
  item: Pick<ProductionOrderDetailItem, 'ngPercent' | 'ngQuantity'>,
): Pick<
  UpdateProductionOrderSchema['items'][number],
  'ngPercent' | 'ngQuantity'
> {
  return item.ngQuantity === null
    ? { ngPercent: item.ngPercent }
    : { ngQuantity: item.ngQuantity };
}

// Diffs form values against the last-saved snapshot rather than relying on TanStack Form's own
// `state.isDirty` — after a successful save the form's mount-time `defaultValues` go stale, and
// `form.reset()` doesn't repaint already-mounted inputs in this version (see the same note on
// `src/hooks/use-form-draft.ts`). Re-deriving "what changed" from `production.items` avoids both
// problems: once `["production-orders"]` is invalidated and `production` refetches to the saved
// values, the diff collapses to empty on its own, no `reset()` call needed. This also doubles as
// the PATCH payload — the backend only touches lines actually sent, so only the changed subset
// should go on the wire. A blanked-out input reads as `undefined`, which never equals the saved
// number, so it always counts as changed — the save button stays enabled and the real error
// surfaces via the schema on submit.
export function getChangedProductionItems(
  values: UpdateProductionOrderSchema,
  production: ProductionOrderDetail,
): UpdateProductionOrderSchema['items'] {
  const savedItems = new Map(
    production.items.map((item) => [item.orderItemId, item]),
  );

  return values.items.filter((item) => {
    const saved = savedItems.get(item.orderItemId);
    const savedNg = saved && toAcceptedNgFormValues(saved);

    return (
      item.quantity !== saved?.quantity ||
      item.ngPercent !== savedNg?.ngPercent ||
      item.ngQuantity !== savedNg?.ngQuantity
    );
  });
}
