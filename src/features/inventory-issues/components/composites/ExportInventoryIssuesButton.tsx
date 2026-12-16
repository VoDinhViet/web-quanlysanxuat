import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import type { ExportInventoryIssuesParams } from '@/features/inventory-issues/api/server-functions/export-inventory-issues.api';
import { exportInventoryIssues } from '@/features/inventory-issues/api/server-functions/export-inventory-issues.api';
import { downloadBase64File, XLSX_MIME_TYPE } from '@/lib/download-file';

type ExportInventoryIssuesButtonProps = {
  // Gồm cả loại phiếu mà trang đang ghim (`excludeIssueType` hoặc `issueType`).
  params: ExportInventoryIssuesParams;
  documentName: string;
};

export function ExportInventoryIssuesButton({
  params,
  documentName,
}: ExportInventoryIssuesButtonProps) {
  const exportInventoryIssuesFn = useServerFn(exportInventoryIssues);
  const { mutateAsync: exportExcel, isPending: isExporting } = useMutation({
    mutationFn: () => exportInventoryIssuesFn({ data: params }),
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
