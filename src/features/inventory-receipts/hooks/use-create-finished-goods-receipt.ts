import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useRef } from 'react';
import { toast } from 'sonner';

import { confirmInventoryReceipt } from '@/features/inventory-receipts/api/server-functions/confirm-inventory-receipt.api';
import { createFinishedGoodsReceipt } from '@/features/inventory-receipts/api/server-functions/create-finished-goods-receipt.api';
import type { CreateFinishedGoodsReceiptSchema } from '@/features/inventory-receipts/schemas/create-finished-goods-receipt.schema';

export function useCreateFinishedGoodsReceipt() {
  const navigate = useNavigate({
    from: '/manage/finished-goods-receipts/create-receipt',
  });
  const queryClient = useQueryClient();
  const createReceiptFn = useServerFn(createFinishedGoodsReceipt);
  const confirmReceiptFn = useServerFn(confirmInventoryReceipt);

  const shouldConfirmRef = useRef(false);
  const createdReceiptIdRef = useRef<string | null>(null);

  const invalidateAndGoToList = async () => {
    await queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] });
    await navigate({
      to: '/manage/finished-goods-receipts',
      search: { page: 1, limit: 10 },
    });
  };

  const { mutateAsync: submit, isPending } = useMutation({
    mutationFn: async (value: CreateFinishedGoodsReceiptSchema) => {
      createdReceiptIdRef.current = null;
      const receipt = await createReceiptFn({ data: value });
      createdReceiptIdRef.current = receipt.id;

      if (shouldConfirmRef.current) {
        await confirmReceiptFn({
          data: { receiptId: receipt.id, stockKind: receipt.stockKind },
        });
      }
    },
    onSuccess: async () => {
      toast.success(
        shouldConfirmRef.current
          ? 'Đã tạo và xác nhận phiếu nhập kho thành phẩm'
          : 'Đã lưu nháp phiếu nhập kho thành phẩm',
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
