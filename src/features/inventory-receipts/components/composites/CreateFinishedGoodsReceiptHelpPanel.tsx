import { CheckCircle, Info } from 'lucide-react';

type HelpStep = {
  title: string;
  tips: string[];
};

const helpSteps: HelpStep[] = [
  {
    title: '1. Nhập thông tin chung',
    tips: ['Nhập “Lý do nhập” (bắt buộc) để truy vết vì sao nhập kho.'],
  },
  {
    title: '2. Chọn thành phẩm',
    tips: [
      'Tích chọn một hoặc nhiều thành phẩm cần nhập trong danh mục.',
      'Có thể tìm theo tên hoặc mã thành phẩm, chọn qua nhiều trang.',
    ],
  },
  {
    title: '3. Nhập số lượng & xác nhận',
    tips: [
      'Nhập số lượng nhập kho cho từng thành phẩm đã chọn.',
      'Lưu nháp: phiếu ở trạng thái Draft.',
      'Xác nhận (Chờ nhập kho): kho bấm “Xác nhận nhập kho” ở trang chi tiết để cộng tồn.',
    ],
  },
];

const processingLogic = [
  'Dùng cho thành phẩm nhập ngoài luồng sản xuất (tồn đầu kỳ, thu hồi...). Thành phẩm từ lệnh sản xuất tự có phiếu sau OQC.',
  'Phiếu thành phẩm không qua IQC.',
  'Phiếu đã nhập kho không huỷ được; muốn đảo thì lập phiếu Điều chỉnh tồn giảm.',
  'Không cho lưu nếu chưa có ít nhất 1 dòng thành phẩm.',
  'Số lượng nhập được phép là số dương (> 0).',
];

// Sidebar tĩnh cạnh form nhập kho thành phẩm, cùng khuôn CreateInventoryReceiptOtherHelpPanel.tsx.
export function CreateFinishedGoodsReceiptHelpPanel() {
  return (
    <div className="space-y-4 rounded-lg bg-card p-4 shadow-card sm:p-5">
      <div>
        <div className="flex items-center gap-1.5 font-medium text-foreground">
          <Info className="size-4 text-primary" />
          <span>Hướng dẫn</span>
        </div>
        <ul className="mt-3 space-y-3">
          {helpSteps.map((step) => (
            <li key={step.title} className="text-xs">
              <p className="font-medium text-foreground">{step.title}</p>
              <ul className="mt-1 list-inside list-disc space-y-0.5 text-muted-foreground">
                {step.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-border/60 pt-4">
        <div className="flex items-center gap-1.5 font-medium text-foreground">
          <CheckCircle className="size-4 text-success" />
          <span>Logic xử lý</span>
        </div>
        <ul className="mt-3 space-y-2">
          {processingLogic.map((rule) => (
            <li key={rule} className="flex items-start gap-2 text-xs">
              <CheckCircle className="mt-0.5 size-3.5 shrink-0 text-success" />
              <span className="text-muted-foreground">{rule}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
