export type UnitRef = {
  id: string;
  code: string;
  name: string;
};

export const UnitType = {
  QUANTITY: 'QUANTITY',
  WEIGHT: 'WEIGHT',
  LENGTH: 'LENGTH',
  VOLUME: 'VOLUME',
} as const;

export type UnitType = (typeof UnitType)[keyof typeof UnitType];

export const unitTypeLabels: Record<UnitType, string> = {
  [UnitType.QUANTITY]: 'Số lượng',
  [UnitType.WEIGHT]: 'Khối lượng',
  [UnitType.LENGTH]: 'Chiều dài',
  [UnitType.VOLUME]: 'Thể tích',
};

export const UnitStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;

export type UnitStatus = (typeof UnitStatus)[keyof typeof UnitStatus];

export const unitStatusLabels: Record<UnitStatus, string> = {
  [UnitStatus.ACTIVE]: 'Hoạt động',
  [UnitStatus.INACTIVE]: 'Ngừng hoạt động',
};

export type Unit = UnitRef & {
  type: UnitType;
  status: UnitStatus;
  updatedAt: string;
};
