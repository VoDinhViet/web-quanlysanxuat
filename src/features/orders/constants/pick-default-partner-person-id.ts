import type { BusinessPartner } from '@/lib/types/business-partner.type';

// The person an order defaults to right after its partner is picked: the partner's primary person,
// else the first one, else none ("" — the form's empty value for an id field).
export function pickDefaultPartnerPersonId(
  partner: BusinessPartner | undefined,
): string {
  const person =
    partner?.people.find((item) => item.isPrimary) ?? partner?.people.at(0);

  return person?.id ?? '';
}
