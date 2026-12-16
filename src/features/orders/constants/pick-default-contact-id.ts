import type { Customer } from '@/lib/types/customer.type';

// The contact an order defaults to right after its customer is picked: the customer's primary contact,
// else the first one, else none ("" — the form's empty value for an id field).
export function pickDefaultContactId(customer: Customer | undefined): string {
  const contact =
    customer?.contacts.find((item) => item.isPrimary) ??
    customer?.contacts.at(0);

  return contact?.id ?? '';
}
