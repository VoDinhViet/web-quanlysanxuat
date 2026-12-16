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
  businessPartnerQueryOptions,
  businessPartnersQueryOptions,
} from '@/features/business-partners/api';
import type { BusinessPartner } from '@/lib/types/business-partner.type';

type BusinessPartnerComboboxProps = {
  selectedPartnerId?: string;
  onSelectPartner: (partnerId?: string) => void;
};

export function BusinessPartnerCombobox({
  selectedPartnerId,
  onSelectPartner,
}: BusinessPartnerComboboxProps) {
  const [q, setQ] = useDebounceValue('', 300);
  const [selected, setSelected] = useState<BusinessPartner | null>(null);

  const { data: businessPartners = [], isFetching } = useQuery({
    ...businessPartnersQueryOptions({
      page: 1,
      limit: 20,
      q: q.trim() || undefined,
    }),
    select: ({ data }) => data,
    placeholderData: keepPreviousData,
  });

  // `selectedPartnerId` có thể đến từ URL (tải lại trang, link chia sẻ) khi chưa chọn gì trong
  // phiên này — lúc đó lấy tên khách hàng theo id để ô vẫn hiện đúng tên.
  const isRestoredFromId =
    Boolean(selectedPartnerId) && selected?.id !== selectedPartnerId;
  const { data: restored } = useQuery({
    ...businessPartnerQueryOptions(selectedPartnerId ?? ''),
    enabled: isRestoredFromId,
  });
  const selectedPartner = selectedPartnerId
    ? isRestoredFromId
      ? (restored ?? null)
      : selected
    : null;

  return (
    <div>
      <Combobox
        items={businessPartners}
        value={selectedPartner}
        onValueChange={(partner) => {
          setSelected(partner);
          onSelectPartner(partner?.id);
        }}
        onInputValueChange={setQ}
        itemToStringLabel={(partner) => partner.name}
        isItemEqualToValue={(partner, current) => partner.id === current.id}
      >
        <ComboboxInput
          id="business-partner-combobox"
          placeholder="Tìm khách hàng..."
          showClear={Boolean(selectedPartnerId)}
          className="w-full text-xs"
        />

        <ComboboxContent>
          <ComboboxEmpty>
            {isFetching ? 'Đang tìm...' : 'Không tìm thấy khách hàng'}
          </ComboboxEmpty>

          <ComboboxList>
            {businessPartners.map((partner) => (
              <ComboboxItem key={partner.id} value={partner}>
                {partner.name}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
