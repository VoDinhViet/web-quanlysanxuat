import { DangerCircle } from '@solar-icons/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { Surface } from '@/components/shared/layouts/Surface';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { downloadSupplyImportTemplate } from '@/features/supplies/api/server-functions/download-supply-import-template.api';
import { importSupplies } from '@/features/supplies/api/server-functions/import-supplies.api';
import { previewImportSupplies } from '@/features/supplies/api/server-functions/preview-import-supplies.api';
import { ImportSuppliesGuideCard } from '@/features/supplies/components/composites/ImportSuppliesGuideCard';
import { ImportSuppliesPreviewCard } from '@/features/supplies/components/composites/ImportSuppliesPreviewCard';
import { ImportSuppliesUploadCard } from '@/features/supplies/components/composites/ImportSuppliesUploadCard';
import { downloadBase64File, XLSX_MIME_TYPE } from '@/lib/download-file';
import type { SupplyImportPreviewRow } from '@/lib/types/supply.type';

export function ImportSuppliesWorkspace() {
  const navigate = useNavigate({ from: '/manage/supplies/import' });
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<SupplyImportPreviewRow[]>([]);
  const [clientError, setClientError] = useState<string | null>(null);

  const goToSupplies = () =>
    navigate({ to: '/manage/supplies', search: { page: 1, limit: 10 } });

  const previewFn = useServerFn(previewImportSupplies);
  const importFn = useServerFn(importSupplies);
  const templateFn = useServerFn(downloadSupplyImportTemplate);

  const previewMutation = useMutation({
    mutationFn: (selected: File) => {
      const formData = new FormData();
      formData.append('file', selected);
      return previewFn({ data: formData });
    },
    onSuccess: setRows,
  });

  const importMutation = useMutation({
    mutationFn: (current: SupplyImportPreviewRow[]) =>
      importFn({
        data: {
          rows: current.map((row) => ({
            rowNumber: row.rowNumber,
            ...row.values,
          })),
        },
      }),
    onSuccess: async () => {
      toast.success('Đã nhập vật tư từ file Excel');
      void queryClient.invalidateQueries({ queryKey: ['supplies'] });
      await goToSupplies();
    },
  });

  const templateMutation = useMutation({
    mutationFn: () => templateFn(),
    onSuccess: ({ base64, filename }) =>
      downloadBase64File(base64, filename, XLSX_MIME_TYPE),
  });

  const resetImport = importMutation.reset;

  const handleFileChange = (selected: File | undefined) => {
    previewMutation.reset();
    resetImport();
    setClientError(null);
    setRows([]);
    setFile(selected ?? null);

    if (selected) {
      previewMutation.mutate(selected);
    }
  };

  const handleFileReject = (message: string) => {
    handleFileChange(undefined);
    setClientError(message);
  };

  const handleRowSave = useCallback(
    (rowNumber: number, values: SupplyImportPreviewRow['values']) => {
      resetImport();
      setRows((current) =>
        current.map((row) =>
          row.rowNumber === rowNumber ? { ...row, values } : row,
        ),
      );
    },
    [resetImport],
  );

  const handleDeleteRow = useCallback(
    (rowNumber: number) => {
      resetImport();
      setRows((current) =>
        current.filter((row) => row.rowNumber !== rowNumber),
      );
    },
    [resetImport],
  );

  const errorMessage =
    clientError ??
    previewMutation.error?.message ??
    importMutation.error?.message ??
    templateMutation.error?.message ??
    null;

  return (
    <>
      {errorMessage && (
        <Alert variant="destructive">
          <DangerCircle />
          <AlertDescription className="max-h-60 overflow-y-auto leading-relaxed whitespace-pre-line">
            {errorMessage}
          </AlertDescription>
        </Alert>
      )}

      <Surface contentClassName="xl:grid xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col">
          <ImportSuppliesUploadCard
            file={file}
            isPending={previewMutation.isPending}
            rowCount={rows.length}
            onFileChange={handleFileChange}
            onFileReject={handleFileReject}
          />
          <ImportSuppliesPreviewCard
            rows={rows}
            isPending={importMutation.isPending}
            onRowSave={handleRowSave}
            onDeleteRow={handleDeleteRow}
            onCancel={() => void goToSupplies()}
            onSubmit={() => importMutation.mutate(rows)}
          />
        </div>
        <ImportSuppliesGuideCard
          isTemplatePending={templateMutation.isPending}
          onDownloadTemplate={() => templateMutation.mutate()}
        />
      </Surface>
    </>
  );
}
