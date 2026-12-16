import { FileText, Paperclip, X } from 'lucide-react';
import { useState } from 'react';
import type { FileRejection } from 'react-dropzone';
import { ErrorCode, useDropzone } from 'react-dropzone';
import { FileUploadProgress } from '@/components/shared/composites/FileUploadProgress';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useFileUploads } from '@/hooks/use-file-uploads';
import type { FileFieldValue } from '@/lib/file-field.schema';
import { resolveFileUrl } from '@/lib/file-url';
import {
  ACCEPTED_DOCUMENT_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  MAX_DOCUMENT_SIZE_MB,
  UploadType,
} from '@/lib/types/file.type';
import { cn } from '@/lib/utils';

function resolveDropRejectionMessage(
  rejections: FileRejection[],
): string | null {
  switch (rejections[0]?.errors[0]?.code) {
    case ErrorCode.FileInvalidType:
      return 'Định dạng file không được hỗ trợ.';
    case ErrorCode.FileTooLarge:
      return 'Kích thước file vượt quá giới hạn cho phép.';
    default:
      return rejections.length > 0 ? 'Không thể tải file lên.' : null;
  }
}

type SupplierDocumentsFieldProps = {
  value: FileFieldValue[];
  // Chấp nhận cả updater function (không chỉ giá trị) — bắt buộc để tránh race khi thả nhiều
  // file liên tiếp (xem onDropAccepted bên dưới): `field.handleChange` của TanStack Form vốn đã
  // hỗ trợ dạng này (`Updater<TData>`).
  onChange: (
    value: FileFieldValue[] | ((prev: FileFieldValue[]) => FileFieldValue[]),
  ) => void;
  disabled?: boolean;
};

// Tài liệu đính kèm NCC (hợp đồng, báo giá, chứng nhận chất lượng) — component riêng của feature
// suppliers, không dùng chung với orders/iqc/oqc.
export function SupplierDocumentsField({
  value,
  onChange,
  disabled,
}: SupplierDocumentsFieldProps) {
  const [clientError, setClientError] = useState<string | null>(null);
  const { uploads, upload, retry, cancel } = useFileUploads(
    UploadType.SUPPLIER_DOCUMENT,
    (uploaded) => onChange((prev) => [...prev, ...uploaded]),
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: ACCEPTED_DOCUMENT_TYPES,
    maxSize: MAX_DOCUMENT_SIZE_BYTES,
    multiple: true,
    disabled,
    onDropAccepted: (files) => {
      setClientError(null);
      upload(files);
    },
    onDropRejected: (rejections) =>
      setClientError(resolveDropRejectionMessage(rejections)),
  });

  const removeFile = (id: string) => {
    onChange((prev) => prev.filter((file) => file.id !== id));
  };

  return (
    <div className="space-y-3">
      <div>
        <span className="block text-sm font-medium text-foreground">
          Tài liệu đính kèm
          {value.length > 0 && (
            <span className="ml-1 font-normal text-muted-foreground">
              · {value.length} tệp
            </span>
          )}
        </span>
        <p className="text-xs text-muted-foreground">
          Hợp đồng, báo giá, chứng nhận chất lượng...
        </p>
      </div>

      <div
        {...getRootProps({
          role: 'button',
          'aria-label': 'Tải tài liệu đính kèm lên',
          className: cn(
            'relative w-full outline-none focus-visible:ring-2 focus-visible:ring-ring',
            disabled && 'pointer-events-none opacity-50',
          ),
        })}
      >
        <input {...getInputProps()} />

        <div
          className={cn(
            'flex min-h-28 w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-input bg-muted/40 px-4 py-4 text-center transition-colors',
            isDragActive && 'border-primary bg-primary/5',
          )}
        >
          <Paperclip className="size-5 text-muted-foreground/60" />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">
              Kéo thả file vào đây hoặc{' '}
              <span className="font-medium text-primary">chọn file</span>
            </p>
            <p className="text-xs text-muted-foreground">
              Hỗ trợ: PDF, Word, Excel, PowerPoint, Bản vẽ, File nén... (tối đa{' '}
              {MAX_DOCUMENT_SIZE_MB}MB)
            </p>
          </div>
        </div>
      </div>

      {clientError && <p className="text-xs text-destructive">{clientError}</p>}

      {value.length > 0 && (
        <ul className="space-y-1.5">
          {value.map((file) => (
            <li
              key={file.id}
              className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2"
            >
              <a
                href={resolveFileUrl(file.url)}
                target="_blank"
                rel="noreferrer"
                className="flex min-w-0 items-center gap-2 text-xs text-foreground hover:text-primary hover:underline"
              >
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                <span className="truncate">{file.originalName}</span>
              </a>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={disabled}
                      aria-label={`Xóa ${file.originalName}`}
                      onClick={() => removeFile(file.id)}
                    >
                      <X className="size-3.5" />
                    </Button>
                  }
                />
                <TooltipContent>Xóa file</TooltipContent>
              </Tooltip>
            </li>
          ))}
        </ul>
      )}

      <FileUploadProgress
        uploads={uploads}
        onRetry={retry}
        onCancel={cancel}
        className="space-y-1.5"
        compact
      />
    </div>
  );
}
