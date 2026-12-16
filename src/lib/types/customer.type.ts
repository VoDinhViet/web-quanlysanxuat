export enum CustomerStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
}

export const customerStatusLabels: Record<CustomerStatus, string> = {
  [CustomerStatus.ACTIVE]: 'Hoạt động',
  [CustomerStatus.PAUSED]: 'Tạm ngưng',
};

/** Mirrors the backend's nested customer-group relation (GET /api/customer-groups). */
export type CustomerGroupRef = {
  id: string;
  code: string;
  name: string;
};

/** Lightweight reference to a customer itself (GET /api/customers) — used by other
 *  domains' nested `customer` relation (e.g. Supply.customer, Product.customer). */
export type CustomerRef = Pick<Customer, 'id' | 'code' | 'name'>;

/** Mirrors the backend's CustomerContactResDto — a customer can have several
 *  contacts; at most one has `isPrimary: true`. */
export type CustomerContact = {
  id: string;
  name: string;
  position: string | null;
  phoneNumber: string | null;
  email: string | null;
  note: string | null;
  isPrimary: boolean;
};

/** Mirrors the backend's nested creator relation. */
export type CustomerCreatorRef = {
  id: string;
  username: string;
};

/** Mirrors the backend's CustomerResDto (GET /api/customers, GET /api/customers/:id). */
export type Customer = {
  id: string;
  code: string;
  name: string;
  group: CustomerGroupRef;
  taxCode: string | null;
  phoneNumber: string | null;
  email: string | null;
  address: string | null;
  note: string | null;
  status: CustomerStatus;
  contacts: CustomerContact[];
  creator: CustomerCreatorRef | null;
  createdAt: string;
  updatedAt: string;
};
