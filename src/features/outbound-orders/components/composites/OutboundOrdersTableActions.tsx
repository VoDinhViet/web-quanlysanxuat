import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Download, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { DisabledAction } from '@/components/shared/primitives/DisabledAction';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { Button, LinkButton } from '@/components/ui/button';
import { exportOutboundOrders } from '@/features/outbound-orders/api/server-functions/export-outbound-orders.api';
import type { OutboundOrdersSearchSchema } from '@/features/outbound-orders/schemas/outbound-orders-search.schema';
import { downloadBase64File, XLSX_MIME_TYPE } from '@/lib/download-file';
import { EXPORT_ROW_LIMIT } from '@/lib/export';

type OutboundOrdersTableActionsProps = {
  search: OutboundOrdersSearchSchema;
  totalRecords: number;
};

export function OutboundOrdersTableActions({
  search,
  totalRecords,
}: OutboundOrdersTableActionsProps) {
  const exportOutboundOrdersFn = useServerFn(exportOutboundOrders);
  const { mutateAsync: exportExcel, isPending: isExporting } = useMutation({
    mutationFn: () => exportOutboundOrdersFn({ data: search }),
  });

  const handleExport = () => {
    toast.promise(
      exportExcel().then(({ base64, filename }) => {
        downloadBase64File(base64, filename, XLSX_MIME_TYPE);
      }),
      {
        loading: 'Đang xuất file Excel lệnh xuất kho...',
        success: 'Đã xuất file Excel lệnh xuất kho',
        error: (error) => error.message || 'Xuất file thất bại',
      },
    );
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {totalRecords > EXPORT_ROW_LIMIT ? (
        <DisabledAction
          label="Xuất Excel"
          hint="quá 10.000 dòng, hãy thu hẹp bộ lọc"
          size="default"
          className="text-xs"
        >
          <Download className="size-4" />
          Xuất Excel
        </DisabledAction>
      ) : (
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
      )}

      <RoutePermissionGate route="/manage/outbound-orders/create">
        <LinkButton to="/manage/outbound-orders/create" className="text-xs">
          <Plus className="size-4" />
          Tạo DO mới
        </LinkButton>
      </RoutePermissionGate>
    </div>
  );
}
