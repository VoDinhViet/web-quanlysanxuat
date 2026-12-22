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
  /** NG báo ở công đoạn. */
  operationNgQty: number;
  /** NG của lô OQC kiểm lần đầu. */
  oqcNgQty: number;
  /** Công đoạn + OQC. */
  totalNgQty: number;
  /** SL NG đã chuyển NCR, chỉ để đối chiếu, không cộng vào tổng. */
  ncrNgQty: number;
};

export type NgSummaryGroup = NgQuantities & {
  key: string;
  label: string;
};

/** Mirrors the backend's NgSummaryRes (GET /api/reports/ng-summary). */
export type NgSummary = {
  groups: NgSummaryGroup[];
  totals: NgQuantities;
};
