export enum PartnerStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
}

export const partnerStatusLabels: Record<PartnerStatus, string> = {
  [PartnerStatus.ACTIVE]: 'Hoạt động',
  [PartnerStatus.PAUSED]: 'Tạm ngưng',
};

export type PartnerGroupRef = {
  id: string;
  code: string;
  name: string;
};

export type BusinessPartnerRef = Pick<BusinessPartner, 'id' | 'code' | 'name'>;

export type PartnerPerson = {
  id: string;
  name: string;
  position: string | null;
  phoneNumber: string | null;
  email: string | null;
  note: string | null;
  isPrimary: boolean;
};

export type BusinessPartnerCreatorRef = {
  id: string;
  username: string;
};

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
