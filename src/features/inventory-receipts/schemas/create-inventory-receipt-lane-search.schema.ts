import { z } from 'zod';

export const createInventoryReceiptLaneSchema = z.enum([
  'po',
  'return',
  'other',
]);

export type CreateInventoryReceiptLane = z.infer<
  typeof createInventoryReceiptLaneSchema
>;

export const createInventoryReceiptLaneSearchSchema = z.object({
  lane: createInventoryReceiptLaneSchema.catch('po'),
});

export type CreateInventoryReceiptLaneSearchSchema = z.infer<
  typeof createInventoryReceiptLaneSearchSchema
>;
