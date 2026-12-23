export const ngSummaryGroupBys = [
  'PRODUCTION_ORDER',
  'PRODUCTION_JOB',
  'CUSTOMER',
  'MONTH',
  'DEFECT_SOURCE',
] as const;

export type NgSummaryGroupBy = (typeof ngSummaryGroupBys)[number];

export const ngSummaryGroupByLabels: Record<NgSummaryGroupBy, string> = {
  PRODUCTION_ORDER: 'Lệnh sản xuất',
  PRODUCTION_JOB: 'Job',
  CUSTOMER: 'Khách hàng',
  MONTH: 'Tháng',
  DEFECT_SOURCE: 'Nguồn NG',
};

type NgQuantities = {
  operationNgQty: number;
  oqcNgQty: number;
  totalNgQty: number;
  ncrNgQty: number;
};

export type NgSummaryGroup = NgQuantities & {
  key: string;
  label: string;
};

export type NgSummary = {
  groups: NgSummaryGroup[];
  totals: NgQuantities;
};
