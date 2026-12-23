import { createOutsourcingOrderSchema } from '@/features/outsourcing-orders/schemas/create-outsourcing-order.schema';
import {
  emptyToUndefined,
  emptyToUndefinedIsoDate,
  toIsoDate,
} from '@/lib/zod-transforms';

export const outsourcingOrderPayloadSchema =
  createOutsourcingOrderSchema.transform(
    ({ items, sendDate, expectedReturnDate, note, ...rest }) => ({
      ...rest,
      sendDate: toIsoDate(sendDate),
      expectedReturnDate: emptyToUndefinedIsoDate(expectedReturnDate),
      note: emptyToUndefined(note),
      items: items.map((item) => ({
        productionJobOperationId: item.productionJobOperationId,
        productionJobBomItemId: item.productionJobBomItemId,
        productionJobId: item.job.id,
        itemId: item.itemId,
        itemCode: item.bomItem.code,
        itemName: item.bomItem.name,
        operationId: item.operation.operationId,
        operationCode: item.operation.code,
        operationName: item.operation.name,
        quantity: item.quantity,
        weight: item.weight,
        area: item.area,
        note: emptyToUndefined(item.note),
      })),
    }),
  );
