import type { BusinessPartner } from '@/lib/types/business-partner.type';

// Địa chỉ giao hàng + người nhận mặc định của phiếu giao hàng theo khách hàng: liên hệ chính
// (không có thì liên hệ đầu tiên), điện thoại ưu tiên của liên hệ rồi mới đến của khách. Trống thì
// "" — giá trị rỗng của ô nhập.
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
