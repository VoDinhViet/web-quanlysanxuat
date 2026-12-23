import type { UpdateProductionOrderSchema } from '@/features/production-orders/schemas/update-production-order.schema';
import type {
  ProductionOrderDetail,
  ProductionOrderDetailItem,
} from '@/lib/types/production-order.type';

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
