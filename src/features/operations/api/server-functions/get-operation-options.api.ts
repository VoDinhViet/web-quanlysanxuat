import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { http, logHttpError } from '@/lib/http';
import type { OperationRef } from '@/lib/types/operation.type';
import { OperationType } from '@/lib/types/operation.type';
import { optional } from '@/lib/zod-transforms';

const getOperationOptionsSchema = z.object({
  q: optional(z.string().trim()),
  type: z.enum(OperationType).optional(),
});

export const getOperationOptions = createServerFn({ method: 'GET' })
  .validator(getOperationOptionsSchema)
  .handler(async ({ data }): Promise<OperationRef[]> => {
    try {
      const response = await http.get<OperationRef[]>(
        '/api/operations/options',
        {
          params: {
            q: data.q,
            type: data.type,
            status: 'ACTIVE',
          },
        },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getOperationOptions');

      return [];
    }
  });
