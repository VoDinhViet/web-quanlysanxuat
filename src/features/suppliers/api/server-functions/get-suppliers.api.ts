import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { Supplier } from '@/lib/types/supplier.type';
import { SupplierStatus } from '@/lib/types/supplier.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

const getSuppliersSchema = z.object({
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
  q: optional(z.string().trim()),
  status: z.enum(SupplierStatus).optional(),
  supplierGroupId: z.string().trim().min(1).optional(),
  countryId: z.string().trim().min(1).optional(),
  order: z.enum(['ASC', 'DESC']).optional(),
});

export const getSuppliers = createServerFn({ method: 'GET' })
  .validator(getSuppliersSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<Supplier>> => {
    try {
      const response = await http.get<PaginatedResponse<Supplier>>(
        '/api/suppliers',
        { params: data },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getSuppliers');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  });
