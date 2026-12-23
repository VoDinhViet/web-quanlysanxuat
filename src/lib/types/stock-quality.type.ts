export const StockQualityStatus = {
  OK: 'OK',
  NG: 'NG',
} as const;

export type StockQualityStatus =
  (typeof StockQualityStatus)[keyof typeof StockQualityStatus];

export const stockQualityStatusLabels: Record<StockQualityStatus, string> = {
  [StockQualityStatus.OK]: 'OK',
  [StockQualityStatus.NG]: 'NG',
};
