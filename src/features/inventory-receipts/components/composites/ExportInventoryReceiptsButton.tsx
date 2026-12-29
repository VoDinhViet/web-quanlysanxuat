import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { exportInventoryReceipts } from '@/features/inventory-receipts/api/server-functions/export-inventory-receipts.api';
import type { InventoryReceiptsSearchSchema } from '@/features/inventory-receipts/schemas/inventory-receipts-search.schema';
import { downloadBase64File, XLSX_MIME_TYPE } from '@/lib/download-file';
import type { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

type ExportInventoryReceiptsButtonProps = {
  search: InventoryReceiptsSearchSchema;
  stockKind: ReceiptStockKind;
  documentName: string;
};

export function ExportInventoryReceiptsButton({
  search,
  stockKind,
  documentName,
}: ExportInventoryReceiptsButtonProps) {
  const exportInventoryReceiptsFn = useServerFn(exportInventoryReceipts);
  const { mutateAsync: exportExcel, isPending: isExporting } = useMutation({
    mutationFn: () =>
      exportInventoryReceiptsFn({ data: { ...search, stockKind } }),
  });

  const handleExport = () => {
    toast.promise(
      exportExcel().then(({ base64, filename }) => {
        downloadBase64File(base64, filename, XLSX_MIME_TYPE);
      }),
      {
        loading: `Đang xuất file Excel ${documentName}...`,
        success: `Đã xuất file Excel ${documentName}`,
        error: (error) => error.message || 'Xuất file thất bại',
      },
    );
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="text-xs"
      disabled={isExporting}
      onClick={handleExport}
    >
      <Download className="size-4" />
      {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
    </Button>
  );
}
