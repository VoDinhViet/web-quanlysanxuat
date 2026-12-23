export const PaymentTerm = {
  IMMEDIATE: 'IMMEDIATE',
  NET_15: 'NET_15',
  NET_30: 'NET_30',
  NET_60: 'NET_60',
  NET_90: 'NET_90',
} as const;

export type PaymentTerm = (typeof PaymentTerm)[keyof typeof PaymentTerm];

export const paymentTermLabels: Record<PaymentTerm, string> = {
  [PaymentTerm.IMMEDIATE]: 'Thanh toán ngay',
  [PaymentTerm.NET_15]: 'Net 15 ngày',
  [PaymentTerm.NET_30]: 'Net 30 ngày',
  [PaymentTerm.NET_60]: 'Net 60 ngày',
  [PaymentTerm.NET_90]: 'Net 90 ngày',
};

export const paymentTermShortLabels: Record<PaymentTerm, string> = {
  [PaymentTerm.IMMEDIATE]: 'TT ngay',
  [PaymentTerm.NET_15]: 'TT 15 ngày',
  [PaymentTerm.NET_30]: 'TT 30 ngày',
  [PaymentTerm.NET_60]: 'TT 60 ngày',
  [PaymentTerm.NET_90]: 'TT 90 ngày',
};
