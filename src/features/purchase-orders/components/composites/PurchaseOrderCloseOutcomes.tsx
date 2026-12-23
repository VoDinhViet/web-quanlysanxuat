type PurchaseOrderCloseOutcomesProps = {
  shortCount: number;
};

export function PurchaseOrderCloseOutcomes({
  shortCount,
}: PurchaseOrderCloseOutcomesProps) {
  return (
    <p className="text-xs leading-normal text-muted-foreground">
      Sau khi đóng, đơn chuyển sang "Hoàn tất" (đánh dấu Đóng sớm). Hàng đã nhập
      thanh toán qua yêu cầu thanh toán lập từ phiếu nhập; phần thiếu (
      {shortCount} dòng) cần báo giá mới nếu vẫn còn nhu cầu.
    </p>
  );
}
