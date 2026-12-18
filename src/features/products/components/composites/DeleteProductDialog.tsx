import { DangerTriangle } from '@solar-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useState } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { itemDeleteBlockersQueryOptions } from '@/features/products/api/options';
import { deleteItem } from '@/features/products/api/server-functions/delete-item.api';
import type { Item, ItemDeleteBlockers } from '@/lib/types/item.type';

type DeleteProductDialogProps = {
  product: Item;
  trigger: ReactElement;
};

// Reads what still uses the item on open, so a blocked delete is explained before the click.
export function DeleteProductDialog({
  product,
  trigger,
}: DeleteProductDialogProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const deleteItemFn = useServerFn(deleteItem);
  const blockersQuery = useQuery({
    ...itemDeleteBlockersQueryOptions(product.id),
    enabled: open,
  });

  const mutation = useMutation({
    mutationFn: () => deleteItemFn({ data: { itemId: product.id } }),
    onSuccess: async () => {
      setOpen(false);
      // The item is gone: drop its detail queries so the invalidation below does not refetch them.
      queryClient.removeQueries({ queryKey: ['items', 'detail', product.id] });
      await queryClient.invalidateQueries({ queryKey: ['items'] });
      await navigate({
        to: '/manage/products',
        search: { page: 1, limit: 10 },
      });
    },
    // Something started using the item after the dialog opened: show it.
    onError: () => blockersQuery.refetch(),
  });

  const blockers = blockersQuery.data;
  const isBlocked =
    blockers !== undefined &&
    Object.values(blockers).some((documents) => documents.length > 0);

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) mutation.reset();
      }}
    >
      <AlertDialogTrigger render={trigger} />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>Xóa sản phẩm/vật tư này?</AlertDialogTitle>
          <AlertDialogDescription>
            {`"${product.name}" (${product.code}) sẽ bị xóa khỏi danh mục.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {blockersQuery.isFetching ? (
          <p className="text-xs text-muted-foreground">
            Đang kiểm tra chứng từ đang dùng...
          </p>
        ) : null}
        {blockersQuery.isError ? (
          <p role="alert" className="text-xs text-destructive">
            {blockersQuery.error.message}
          </p>
        ) : null}
        {blockers && isBlocked && !blockersQuery.isFetching ? (
          <ItemDeleteBlockersNotice
            blockers={blockers}
            onNavigate={() => setOpen(false)}
          />
        ) : null}
        {mutation.isError && !isBlocked ? (
          <p role="alert" className="text-xs text-destructive">
            {mutation.error.message}
          </p>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>
            Hủy
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={
              // A failed check still lets the user try: the delete is checked again server-side.
              blockersQuery.isPending ||
              blockersQuery.isFetching ||
              isBlocked ||
              mutation.isPending
            }
            onClick={() => {
              mutation.mutate();
            }}
          >
            {mutation.isPending ? 'Đang xử lý...' : 'Xác nhận'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

type ItemDeleteBlockersNoticeProps = {
  blockers: ItemDeleteBlockers;
  onNavigate: () => void;
};

function ItemDeleteBlockersNotice({
  blockers,
  onNavigate,
}: ItemDeleteBlockersNoticeProps) {
  const linkClassName =
    'font-mono underline decoration-dotted underline-offset-2 hover:decoration-solid';
  const hasDocuments =
    blockers.orders.length > 0 ||
    blockers.productionOrders.length > 0 ||
    blockers.productionJobs.length > 0;

  return (
    <div className="flex gap-2 rounded-lg bg-warning-soft p-3 text-xs text-warning-ink">
      <DangerTriangle className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 space-y-2">
        <p className="font-medium">Chưa xoá được, còn dùng trong:</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <BlockerGroup label="BOM sản phẩm">
            {blockers.products.map((parentProduct) => (
              <Link
                key={parentProduct.id}
                to="/manage/products/$productId"
                params={{ productId: parentProduct.id }}
                search={{ tab: 'boms' }}
                onClick={onNavigate}
                className={linkClassName}
              >
                {parentProduct.code} {parentProduct.revision}
              </Link>
            ))}
          </BlockerGroup>
          <BlockerGroup label="Đơn hàng">
            {blockers.orders.map((order) => (
              <Link
                key={order.id}
                to="/manage/orders/$orderId"
                params={{ orderId: order.id }}
                onClick={onNavigate}
                className={linkClassName}
              >
                {order.code}
              </Link>
            ))}
          </BlockerGroup>
          <BlockerGroup label="Lệnh sản xuất">
            {blockers.productionOrders.map((productionOrder) => (
              <Link
                key={productionOrder.id}
                to="/manage/production-orders/$productionOrderId"
                params={{ productionOrderId: productionOrder.id }}
                onClick={onNavigate}
                className={linkClassName}
              >
                {productionOrder.code}
              </Link>
            ))}
          </BlockerGroup>
          <BlockerGroup label="Job">
            {blockers.productionJobs.map((productionJob) => (
              <Link
                key={productionJob.id}
                to="/manage/production-jobs/$productionJobId"
                params={{ productionJobId: productionJob.id }}
                search={{ tab: 'info' }}
                onClick={onNavigate}
                className={linkClassName}
              >
                {productionJob.code}
              </Link>
            ))}
          </BlockerGroup>
        </dl>
        <p>
          {hasDocuments
            ? 'Đơn hàng, LSX và Job đã dùng thì không xoá được; chuyển sang "Ngừng sử dụng" nếu không dùng nữa.'
            : 'Gỡ dòng này khỏi BOM các sản phẩm trên rồi xoá lại.'}
        </p>
      </div>
    </div>
  );
}

type BlockerGroupProps = {
  label: string;
  children: ReactNode[];
};

function BlockerGroup({ label, children }: BlockerGroupProps) {
  if (children.length === 0) return null;

  return (
    <>
      <dt className="font-medium">{label}</dt>
      <dd className="flex flex-wrap gap-x-2 gap-y-0.5">{children}</dd>
    </>
  );
}
