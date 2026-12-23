import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { currentUserQueryOptions } from '@/features/auth/api';
import { updatePurchaseOrder } from '@/features/purchase-orders/api/server-functions/update-purchase-order.api';
import { useGetUserOptions } from '@/features/users/api';
import type { PurchaseOrderUserRef } from '@/lib/types/purchase-order.type';

type UserOption = {
  value: string;
  label: string;
};

type PurchaseOrderAssigneeProps = {
  purchaseOrderId: string;
  assignedUser: PurchaseOrderUserRef | null;
  editable: boolean;
};

export function PurchaseOrderAssignee({
  purchaseOrderId,
  assignedUser,
  editable,
}: PurchaseOrderAssigneeProps) {
  const queryClient = useQueryClient();
  const updatePurchaseOrderFn = useServerFn(updatePurchaseOrder);
  const { data: profile } = useQuery(currentUserQueryOptions);

  const {
    options: userOptions,
    isFetching,
    emptyMessage,
    onSearchChange,
  } = useGetUserOptions();

  const defaultOption: UserOption | null = useMemo(() => {
    if (assignedUser) {
      return { value: assignedUser.id, label: assignedUser.fullName };
    }
    if (profile?.userId) {
      return {
        value: profile.userId,
        label: profile.fullName ?? profile.username,
      };
    }
    return null;
  }, [assignedUser, profile]);

  const [pickedAssignee, setPickedAssignee] = useState<
    UserOption | null | undefined
  >(undefined);
  const selected =
    pickedAssignee === undefined ? defaultOption : pickedAssignee;

  const { mutate: save } = useMutation({
    mutationFn: (assignedUserId: string | null) =>
      updatePurchaseOrderFn({ data: { purchaseOrderId, assignedUserId } }),
    onSuccess: async (_, assignedUserId) => {
      await queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
      if (assignedUserId !== null) setPickedAssignee(undefined);
    },
    onError: (error) => {
      toast.error(error.message);
      setPickedAssignee(undefined);
    },
  });

  useEffect(() => {
    if (editable && !assignedUser && profile?.userId) {
      save(profile.userId);
    }
  }, [editable, assignedUser, profile?.userId, save]);

  if (!editable) {
    return (
      <div className="min-w-0 space-y-1">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Người phụ trách
        </p>
        <p className="truncate text-sm font-medium text-foreground">
          {assignedUser?.fullName ??
            profile?.fullName ??
            profile?.username ??
            '—'}
        </p>
      </div>
    );
  }

  const items =
    selected && !userOptions.some((o) => o.value === selected.value)
      ? [selected, ...userOptions]
      : userOptions;

  return (
    <div className="min-w-0 space-y-1">
      <label
        htmlFor="purchase-order-assignee"
        className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
      >
        Người phụ trách
      </label>
      <Combobox
        items={items}
        value={selected}
        onValueChange={(next) => {
          setPickedAssignee(next);
          save(next ? next.value : null);
        }}
        isItemEqualToValue={(itemValue, current) =>
          itemValue.value === current.value
        }
        onInputValueChange={onSearchChange}
      >
        <ComboboxInput
          id="purchase-order-assignee"
          placeholder="Chọn người phụ trách"
          className="h-9 w-full bg-card text-xs"
        />
        <ComboboxContent>
          <ComboboxEmpty>
            {isFetching ? 'Đang tìm...' : emptyMessage}
          </ComboboxEmpty>
          <ComboboxList>
            {items.map((option) => (
              <ComboboxItem key={option.value} value={option}>
                {option.label}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
