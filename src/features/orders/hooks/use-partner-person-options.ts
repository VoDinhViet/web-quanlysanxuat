import { useQuery } from '@tanstack/react-query';

import { businessPartnerQueryOptions } from '@/features/business-partners/api';

export function usePartnerPersonOptions(partnerId: string | undefined) {
  const { data: partner, isFetching } = useQuery({
    ...businessPartnerQueryOptions(partnerId ?? ''),
    enabled: !!partnerId,
  });

  const options = (partner?.people ?? []).map((person) => ({
    value: person.id,
    label: [person.name, person.position, person.phoneNumber]
      .filter(Boolean)
      .join(' - '),
  }));

  return { options, isPending: !!partnerId && isFetching };
}
