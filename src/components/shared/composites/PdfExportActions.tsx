import {
  AltArrowDown,
  DocumentText,
  FileDownload,
  Printer,
} from '@solar-icons/react';
import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useEventListener } from 'usehooks-ts';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useHasPermission } from '@/hooks/use-permissions';
import {
  downloadBase64File,
  PDF_MIME_TYPE,
  printBase64Pdf,
} from '@/lib/download-file';
import type { PermissionCode } from '@/lib/types/permission.type';

type PdfExportActionsProps = {
  fetchPdf: () => Promise<{ base64: string; filename: string }>;
  permission: PermissionCode;
  documentName: string;
  formCode?: string;
};

export function PdfExportActions({
  fetchPdf,
  permission,
  documentName,
  formCode,
}: PdfExportActionsProps) {
  const { mutateAsync: requestPdf, isPending: isFetchingPdf } = useMutation({
    mutationFn: fetchPdf,
  });

  const handlePrint = () => {
    toast.promise(
      requestPdf().then(({ base64 }) => {
        printBase64Pdf(base64);
      }),
      {
        loading: 'Đang tải dữ liệu in...',
        success: `Đã mở bản in ${documentName}`,
        error: (error) => error.message || 'In thất bại',
      },
    );
  };

  const canExport = useHasPermission(permission);

  useEventListener('keydown', (event) => {
    const isPrintShortcut =
      (event.ctrlKey || event.metaKey) &&
      !event.shiftKey &&
      !event.altKey &&
      event.key.toLowerCase() === 'p';
    if (!canExport || !isPrintShortcut) return;

    event.preventDefault();
    if (event.repeat || isFetchingPdf) return;

    handlePrint();
  });

  const handleExportPdf = () => {
    toast.promise(
      requestPdf().then(({ base64, filename }) => {
        downloadBase64File(base64, filename, PDF_MIME_TYPE);
      }),
      {
        loading: `Đang tạo ${documentName}...`,
        success: `Đã xuất ${documentName}${formCode ? ` (${formCode})` : ''}`,
        error: (error) => error.message || 'Xuất file thất bại',
      },
    );
  };

  if (!canExport) return null;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={isFetchingPdf}
        onClick={handlePrint}
      >
        {isFetchingPdf ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Printer className="size-4" />
        )}
        In
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button type="button" variant="outline" disabled={isFetchingPdf}>
              <FileDownload className="size-4" />
              <span>Xuất</span>
              <AltArrowDown className="size-3.5 opacity-60" />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-60 p-1.5">
          <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-muted-foreground">
            Tùy chọn xuất dữ liệu
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="my-1" />
          <DropdownMenuItem
            disabled={isFetchingPdf}
            onClick={handleExportPdf}
            className="flex cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2 hover:bg-muted/80"
          >
            <DocumentText className="mt-0.5 size-4 shrink-0 text-destructive" />
            <div className="flex flex-col">
              <span className="text-xs font-medium text-foreground first-letter:uppercase">
                {documentName}
              </span>
              <span className="text-xs text-muted-foreground">
                File tài liệu PDF
              </span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
