// Mirrors the backend's `StockQualityStatus` (pg enum `stock_quality_status`): the compartment a
// finished-goods quantity sits in. NG stock is shippable like OK; the status only separates the
// numbers.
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
