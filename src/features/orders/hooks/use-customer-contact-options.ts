import { useQuery } from '@tanstack/react-query';

import { customerQueryOptions } from '@/features/customers/api';

// Options for the order form's "Người liên hệ" select — the contacts of the customer picked above
// it. Shares the query key with CustomerPicker's own detail read, so it costs no extra request.
export function useCustomerContactOptions(customerId: string | undefined) {
  const { data: customer, isFetching } = useQuery({
    ...customerQueryOptions(customerId ?? ''),
    enabled: !!customerId,
  });

  const options = (customer?.contacts ?? []).map((contact) => ({
    value: contact.id,
    label: [contact.name, contact.position, contact.phoneNumber]
      .filter(Boolean)
      .join(' - '),
  }));

  return { options, isPending: !!customerId && isFetching };
}
