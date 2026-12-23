import type { BusinessPartner } from '@/lib/types/business-partner.type';

export function pickDefaultPartnerPersonId(
  partner: BusinessPartner | undefined,
): string {
  const person =
    partner?.people.find((item) => item.isPrimary) ?? partner?.people.at(0);

  return person?.id ?? '';
}
