import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useDebounceValue } from 'usehooks-ts';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import {
  customerQueryOptions,
  customersQueryOptions,
} from '@/features/customers/api';
import type { Customer } from '@/lib/types/customer.type';

type CustomerComboboxProps = {
  selectedCustomerId?: string;
  onSelectCustomer: (customerId?: string) => void;
};

export function CustomerCombobox({
  selectedCustomerId,
  onSelectCustomer,
}: CustomerComboboxProps) {
  const [q, setQ] = useDebounceValue('', 300);
  const [selected, setSelected] = useState<Customer | null>(null);

  const { data: customers = [], isFetching } = useQuery({
    ...customersQueryOptions({
      page: 1,
      limit: 20,
      q: q.trim() || undefined,
    }),
    select: ({ data }) => data,
    placeholderData: keepPreviousData,
  });

  // `selectedCustomerId` có thể đến từ URL (tải lại trang, link chia sẻ) khi chưa chọn gì trong
  // phiên này — lúc đó lấy tên khách hàng theo id để ô vẫn hiện đúng tên.
  const isRestoredFromId =
    Boolean(selectedCustomerId) && selected?.id !== selectedCustomerId;
  const { data: restored } = useQuery({
    ...customerQueryOptions(selectedCustomerId ?? ''),
    enabled: isRestoredFromId,
  });
  const selectedCustomer = selectedCustomerId
    ? isRestoredFromId
      ? (restored ?? null)
      : selected
    : null;

  return (
    <div>
      <Combobox
        items={customers}
        value={selectedCustomer}
        onValueChange={(customer) => {
          setSelected(customer);
          onSelectCustomer(customer?.id);
        }}
        onInputValueChange={setQ}
        itemToStringLabel={(customer) => customer.name}
        isItemEqualToValue={(customer, current) => customer.id === current.id}
      >
        <ComboboxInput
          id="customer-combobox"
          placeholder="Tìm khách hàng..."
          showClear={Boolean(selectedCustomerId)}
          className="w-full text-xs"
        />

        <ComboboxContent>
          <ComboboxEmpty>
            {isFetching ? 'Đang tìm...' : 'Không tìm thấy khách hàng'}
          </ComboboxEmpty>

          <ComboboxList>
            {customers.map((customer) => (
              <ComboboxItem key={customer.id} value={customer}>
                {customer.name}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
