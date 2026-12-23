import type { FileResource } from '@/lib/types/file.type';
import type { PaymentTerm } from '@/lib/types/payment-term.type';

export enum SupplierStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  STOPPED = 'STOPPED',
}

export const supplierStatusLabels: Record<SupplierStatus, string> = {
  [SupplierStatus.ACTIVE]: 'Đang hoạt động',
  [SupplierStatus.PAUSED]: 'Tạm ngưng',
  [SupplierStatus.STOPPED]: 'Đã ngừng hợp tác',
};

export enum SupplierType {
  INDIVIDUAL = 'INDIVIDUAL',
  COMPANY = 'COMPANY',
  HOUSEHOLD = 'HOUSEHOLD',
}

export const supplierTypeLabels: Record<SupplierType, string> = {
  [SupplierType.INDIVIDUAL]: 'Cá nhân',
  [SupplierType.COMPANY]: 'Công ty',
  [SupplierType.HOUSEHOLD]: 'Hộ kinh doanh',
};

export enum PaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
}

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: 'Tiền mặt',
  [PaymentMethod.BANK_TRANSFER]: 'Chuyển khoản',
};

export type SupplierGroupRef = {
  id: string;
  code: string;
  name: string;
};

export type CountryRef = {
  id: string;
  code: string;
  name: string;
  logoUrl: string | null;
};

export type SupplierCreatorRef = {
  id: string;
  username: string;
};

export type SupplierRef = {
  id: string;
  code: string;
  name: string;
};

export type SupplierRepresentative = {
  id: string;
  name: string;
  phoneNumber: string | null;
  isPrimary: boolean;
};

export function getPrimaryRepresentative(
  representatives: SupplierRepresentative[],
): SupplierRepresentative | undefined {
  return representatives.find((rep) => rep.isPrimary) ?? representatives[0];
}

export type SupplierPayment = {
  bankName: string | null;
  bankAccountNumber: string | null;
  bankAccountHolder: string | null;
  bankBranch: string | null;
  defaultPaymentMethod: PaymentMethod | null;
  defaultPaymentTerm: PaymentTerm | null;
  creditLimit: number | null;
  creditLimitStartDate: string | null;
};

export type SupplierFile = {
  id: string;
  file: FileResource;
};

export type Supplier = {
  id: string;
  code: string;
  name: string;
  group: SupplierGroupRef | null;
  type: SupplierType;
  taxCode: string | null;
  phoneNumber: string | null;
  email: string | null;
  representatives: SupplierRepresentative[];
  address: string;
  note: string | null;
  logo: FileResource | null;
  country: CountryRef | null;
  payment: SupplierPayment;
  rating: number | null;
  status: SupplierStatus;
  internalNote: string | null;
  files: SupplierFile[];
  creator: SupplierCreatorRef | null;
  createdAt: string;
  updatedAt: string;
};

export type SupplierStats = {
  total: number;
  active: number;
  paused: number;
  stopped: number;
};
