import type { Customer } from '@/lib/types/customer.type';

// Địa chỉ giao hàng + người nhận mặc định của phiếu giao hàng theo khách hàng: liên hệ chính
// (không có thì liên hệ đầu tiên), điện thoại ưu tiên của liên hệ rồi mới đến của khách. Trống thì
// "" — giá trị rỗng của ô nhập.
export function selectDefaultDeliveryInfo(customer: Customer) {
  const receiverContact =
    customer.contacts.find((contact) => contact.isPrimary) ??
    customer.contacts.at(0);

  return {
    deliveryAddress: customer.address ?? '',
    receiverName: receiverContact?.name ?? '',
    receiverPhone: receiverContact?.phoneNumber ?? customer.phoneNumber ?? '',
  };
}
