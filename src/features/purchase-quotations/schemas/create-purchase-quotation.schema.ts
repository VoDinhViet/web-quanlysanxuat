import { z } from 'zod';

import { fileFieldSchema } from '@/lib/file-field.schema';
import { Currency } from '@/lib/types/order.type';
import type { PurchaseQuotationDetail } from '@/lib/types/purchase-quotation.type';

const quotationItemSupplierFields = {
  supplierId: z.string().trim().min(1, 'Vui lòng chọn NCC'),
  supplierLabel: z.string(),
  unitPrice: z
    .number('Vui lòng nhập giá báo')
    .min(0, 'Giá báo không được âm')
    .optional()
    .pipe(z.number('Vui lòng nhập giá báo')),
  currency: z.enum(Currency).default(Currency.VND),
  quotationUnit: z
    .string()
    .trim()
    .max(50, 'Đơn vị báo giá tối đa 50 ký tự')
    .optional(),
  quotationQuantity: z
    .number()
    .positive('Số lượng báo giá phải lớn hơn 0')
    .optional(),
  leadTimeDays: z.number().min(0, 'Leadtime không được âm').optional(),
  note: z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự'),
  files: z.array(fileFieldSchema).default([]),
};

export const quotationItemSupplierSchema = z
  .object(quotationItemSupplierFields)
  .refine(
    (val) => {
      const hasUnit = Boolean(val.quotationUnit?.trim());
      const hasQuantity = val.quotationQuantity !== undefined;
      return (hasUnit && hasQuantity) || (!hasUnit && !hasQuantity);
    },
    {
      message:
        'Vui lòng nhập cả đơn vị báo giá và số lượng báo giá riêng, hoặc để trống cả hai',
      path: ['quotationQuantity'],
    },
  );
export type QuotationItemSupplierValue = z.input<
  typeof quotationItemSupplierSchema
>;

const quotationItemAllocationFields = {
  purchaseRequestItemId: z.string().trim().min(1),
  prCode: z.string(),
  requestedQuantity: z.number(),
  neededDate: z.string(),
  quantity: z
    .number('Số lượng phải lớn hơn 0')
    .positive('Số lượng phải lớn hơn 0')
    .optional()
    .pipe(z.number('Số lượng phải lớn hơn 0')),
  quantityAdjustmentReason: z
    .string()
    .trim()
    .max(500, 'Lý do tối đa 500 ký tự'),
};

export const quotationItemAllocationSchema = z.object(
  quotationItemAllocationFields,
);
export type QuotationItemAllocationValue = z.input<
  typeof quotationItemAllocationSchema
>;

const pickedQuotationItemFields = {
  itemId: z.string().trim().min(1),
  itemCode: z.string(),
  itemName: z.string(),
  unitId: z.string().optional(),
  unit: z.string(),
  allocations: z.array(quotationItemAllocationSchema).min(1),
  suppliers: z.array(quotationItemSupplierSchema),
};

export const pickedQuotationItemSchema = z
  .object(pickedQuotationItemFields)
  .refine(
    (item) =>
      new Set(item.suppliers.map((supplier) => supplier.supplierId)).size ===
      item.suppliers.length,
    {
      message: 'Một NCC chỉ được chọn 1 lần cho mỗi vật tư',
      path: ['suppliers'],
    },
  );

export type PickedQuotationItemValue = z.input<
  typeof pickedQuotationItemSchema
>;

export const createQuotationFormSchema = z
  .object({
    items: z
      .array(pickedQuotationItemSchema)
      .min(1, 'Chọn ít nhất 1 vật tư cần báo giá'),
    note: z.string().trim().max(1000, 'Ghi chú tối đa 1000 ký tự').default(''),
    exchangeRate: z.number().positive('Tỷ giá phải lớn hơn 0').optional(),
  })
  .refine((value) => value.items.some((item) => item.suppliers.length > 0), {
    message: 'Thêm ít nhất 1 NCC cho một vật tư bất kỳ',
    path: ['items'],
  })
  .refine(
    (value) =>
      value.exchangeRate !== undefined ||
      !value.items.some((item) =>
        item.suppliers.some((supplier) => supplier.currency === Currency.USD),
      ),
    { message: 'Vui lòng nhập tỷ giá USD', path: ['exchangeRate'] },
  );

export type CreateQuotationFormSchema = z.input<
  typeof createQuotationFormSchema
>;

export const createQuotationFormDefaultValues: CreateQuotationFormSchema = {
  items: [],
  note: '',
  exchangeRate: undefined,
};

export function mapQuotationDetailToFormValues(
  quotation: PurchaseQuotationDetail,
): CreateQuotationFormSchema {
  return {
    note: quotation.note ?? '',
    exchangeRate: quotation.exchangeRate ?? undefined,
    items: (quotation.items ?? []).map((item) => ({
      itemId: item.item.id,
      itemCode: item.item.code,
      itemName: item.item.name,
      unitId: item.item.unit.id,
      unit: item.item.unit.name,
      allocations: item.allocations.map((allocation) => ({
        purchaseRequestItemId: allocation.purchaseRequestItem.id,
        prCode: allocation.purchaseRequest.code,
        requestedQuantity: allocation.purchaseRequestItem.quantity,
        neededDate: '',
        quantity: allocation.quantity,
        quantityAdjustmentReason: allocation.quantityAdjustmentReason ?? '',
      })),
      suppliers: item.suppliers.map((supplier) => ({
        supplierId: supplier.supplier.id,
        supplierLabel: `${supplier.supplier.name} (${supplier.supplier.code})`,
        unitPrice: supplier.unitPrice ?? undefined,
        currency: supplier.currency,
        quotationUnit: supplier.quotationUnit ?? undefined,
        quotationQuantity: supplier.quotationQuantity ?? undefined,
        leadTimeDays: supplier.leadTimeDays ?? undefined,
        note: supplier.note ?? '',
        files: (supplier.files ?? []).map((file) => ({
          id: file.id,
          url: file.url,
          originalName: file.originalName,
          mimetype: file.mimetype,
          size: file.size,
          type: file.type,
          kind: file.kind,
          createdAt: file.createdAt,
        })),
      })),
    })),
  };
}
