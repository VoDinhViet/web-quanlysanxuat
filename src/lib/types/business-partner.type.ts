export enum PartnerStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
}

export const partnerStatusLabels: Record<PartnerStatus, string> = {
  [PartnerStatus.ACTIVE]: 'Hoạt động',
  [PartnerStatus.PAUSED]: 'Tạm ngưng',
};

/** Mirrors the backend's nested partner-group relation (GET /api/partner-groups). */
export type PartnerGroupRef = {
  id: string;
  code: string;
  name: string;
};

/** Lightweight reference to a partner itself (GET /api/business-partners) — used by other
 *  domains' nested `partner` relation (e.g. Supply.partner, Product.partner). */
export type BusinessPartnerRef = Pick<BusinessPartner, 'id' | 'code' | 'name'>;

/** Mirrors the backend's PartnerPersonResDto — a partner can have several
 *  people; at most one has `isPrimary: true`. */
export type PartnerPerson = {
  id: string;
  name: string;
  position: string | null;
  phoneNumber: string | null;
  email: string | null;
  note: string | null;
  isPrimary: boolean;
};

/** Mirrors the backend's nested creator relation. */
export type BusinessPartnerCreatorRef = {
  id: string;
  username: string;
};

/** Mirrors the backend's BusinessPartnerResDto (GET /api/business-partners, GET /api/business-partners/:id). */
export type BusinessPartner = {
  id: string;
  code: string;
  name: string;
  group: PartnerGroupRef;
  taxCode: string | null;
  phoneNumber: string | null;
  email: string | null;
  address: string | null;
  note: string | null;
  status: PartnerStatus;
  people: PartnerPerson[];
  creator: BusinessPartnerCreatorRef | null;
  createdAt: string;
  updatedAt: string;
};
