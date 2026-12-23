import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useRef } from 'react';
import { toast } from 'sonner';

import { confirmInventoryReceipt } from '@/features/inventory-receipts/api/server-functions/confirm-inventory-receipt.api';
import { createInventoryReceipt } from '@/features/inventory-receipts/api/server-functions/create-inventory-receipt.api';
import type { CreateInventoryReceiptSchema } from '@/features/inventory-receipts/schemas/create-inventory-receipt.schema';

export function useCreateInventoryReceipt() {
  const navigate = useNavigate({
    from: '/manage/inventory-receipts/create-receipt',
  });
  const queryClient = useQueryClient();
  const createReceiptFn = useServerFn(createInventoryReceipt);
  const confirmReceiptFn = useServerFn(confirmInventoryReceipt);

  const shouldConfirmRef = useRef(false);
  const createdReceiptIdRef = useRef<string | null>(null);

  const invalidateAndGoToList = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
      queryClient.invalidateQueries({ queryKey: ['iqc'] }),
      queryClient.invalidateQueries({ queryKey: ['reports'] }),
    ]);
    await navigate({
      to: '/manage/inventory-receipts',
      search: { page: 1, limit: 10 },
    });
  };

  const { mutateAsync: submit, isPending } = useMutation({
    mutationFn: async (value: CreateInventoryReceiptSchema) => {
      createdReceiptIdRef.current = null;
      const receipt = await createReceiptFn({ data: value });
      createdReceiptIdRef.current = receipt.id;

      if (shouldConfirmRef.current) {
        await confirmReceiptFn({
          data: {
            receiptId: receipt.id,
            stockKind: receipt.stockKind,
          },
        });
      }
    },
    onSuccess: async () => {
      toast.success(
        shouldConfirmRef.current
          ? 'Đã tạo và xác nhận phiếu nhập kho'
          : 'Đã lưu nháp phiếu nhập kho',
      );
      await invalidateAndGoToList();
    },
    onError: async (error) => {
      if (!createdReceiptIdRef.current) {
        toast.error(error.message);
        return;
      }

      toast.error(
        `${error.message} Phiếu đã được tạo, vui lòng mở phiếu trong danh sách để hoàn tất.`,
      );
      await invalidateAndGoToList();
    },
  });

  return { submit, isPending, shouldConfirmRef };
}
