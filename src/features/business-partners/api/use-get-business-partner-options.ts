import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebounceValue } from 'usehooks-ts';

import { businessPartnerOptionsQueryOptions } from '@/features/business-partners/api/options';

export function useGetBusinessPartnerOptions() {
  const [q, setQ] = useDebounceValue('', 300);

  const { data, isFetching } = useQuery({
    ...businessPartnerOptionsQueryOptions(q),
    placeholderData: keepPreviousData,
    select: (businessPartners) => ({
      businessPartners,
      options: businessPartners.map((partner) => ({
        value: partner.id,
        label: partner.name,
      })),
    }),
  });

  return {
    businessPartners: data?.businessPartners ?? [],
    options: data?.options ?? [],
    isFetching,
    onSearchChange: setQ,
  };
}
