import type { BusinessPartner } from '@/lib/types/business-partner.type';

export function selectDefaultDeliveryInfo(partner: BusinessPartner) {
  const receiverPartnerPerson =
    partner.people.find((person) => person.isPrimary) ?? partner.people.at(0);

  return {
    deliveryAddress: partner.address ?? '',
    receiverName: receiverPartnerPerson?.name ?? '',
    receiverPhone:
      receiverPartnerPerson?.phoneNumber ?? partner.phoneNumber ?? '',
  };
}
