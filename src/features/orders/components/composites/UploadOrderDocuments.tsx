import { AlertCircle, ExternalLink, Upload, X } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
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
import { getDocumentTypeInfo } from '@/lib/document-type';
import type { FileFieldValue } from '@/lib/file-field.schema';
import { resolveFileUrl } from '@/lib/file-url';
import {
  ACCEPTED_EVIDENCE_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  MAX_DOCUMENT_SIZE_MB,
  UploadType,
} from '@/lib/types/file.type';
import { cn } from '@/lib/utils';

function resolveDropRejectionMessage(
  rejections: FileRejection[],
): string | null {
  const firstError = rejections.at(0)?.errors.at(0);
  switch (firstError?.code) {
    case ErrorCode.FileInvalidType:
      return 'Định dạng tệp không được hỗ trợ.';
    case ErrorCode.FileTooLarge:
      return `Kích thước tệp vượt quá ${MAX_DOCUMENT_SIZE_MB}MB.`;
    case ErrorCode.TooManyFiles:
      return 'Số lượng tệp vượt giới hạn.';
    default:
      return rejections.length > 0
        ? firstError?.message || 'Không thể tải tệp lên.'
        : null;
  }
}

export type UploadOrderDocumentsProps = {
  value: FileFieldValue[];
  // Chấp nhận cả updater function (không chỉ giá trị) — bắt buộc để tránh race khi thả nhiều
  // file liên tiếp: `field.handleChange` của TanStack Form vốn đã hỗ trợ dạng này (`Updater<TData>`).
  onChange: (
    value: FileFieldValue[] | ((prev: FileFieldValue[]) => FileFieldValue[]),
  ) => void;
  disabled?: boolean;
  className?: string;
};

/**
 * Upload tài liệu, hình ảnh đính kèm đơn hàng (hợp đồng, bản vẽ, chứng từ, ảnh PO).
 * Thiết kế đồng bộ phong cách với UploadProductDocuments.
 */
export function UploadOrderDocuments({
  value = [],
  onChange,
  disabled,
  className,
}: UploadOrderDocumentsProps) {
  const [clientError, setClientError] = useState<string | null>(null);
  const { uploads, upload, retry, cancel } = useFileUploads(
    UploadType.ORDER_DOCUMENT,
    (uploaded) => onChange((prev) => [...prev, ...uploaded]),
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: ACCEPTED_EVIDENCE_TYPES,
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

  const clearAllFiles = () => {
    onChange([]);
  };

  const totalBytes = value.reduce((sum, file) => sum + (file.size || 0), 0);

  return (
    <div className={cn('space-y-2.5', className)}>
      {/* Header đồng bộ phong cách UploadProductDocuments */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-foreground">
            Tài liệu đính kèm
          </label>
          {value.length > 0 && (
            <span className="font-mono text-xs text-muted-foreground">
              ({value.length})
            </span>
          )}
        </div>

        {value.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-muted-foreground">
              {prettyBytes(totalBytes)}
            </span>
            {!disabled && (
              <button
                type="button"
                onClick={clearAllFiles}
                className="text-xs text-muted-foreground transition-colors hover:text-destructive"
              >
                Xóa tất cả
              </button>
            )}
          </div>
        )}
      </div>

      {/* Dropzone phong cách Linear / Vercel */}
      <div
        {...getRootProps({
          role: 'button',
          'aria-label': 'Tải tài liệu đính kèm đơn hàng lên',
          className: cn(
            'group relative flex min-h-24 w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-4 text-center transition-all duration-150 outline-none hover:border-foreground/25 hover:bg-muted/35 focus-visible:ring-2 focus-visible:ring-ring',
            isDragActive && 'scale-[0.995] border-foreground/40 bg-muted/50',
            disabled && 'pointer-events-none opacity-50',
          ),
        })}
      >
        <input {...getInputProps()} />

        <div className="flex size-7 items-center justify-center rounded-lg border border-border/60 bg-background text-muted-foreground shadow-2xs transition-colors group-hover:text-foreground">
          <Upload className="size-3.5" strokeWidth={1.75} />
        </div>

        <div>
          <p className="text-xs text-muted-foreground">
            Kéo thả tài liệu, hình ảnh vào đây hoặc{' '}
            <span className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground">
              chọn tệp
            </span>
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground/70">
            Hình ảnh, CAD, PDF, Word, Excel, video, ZIP (tối đa{' '}
            {MAX_DOCUMENT_SIZE_MB}
            MB). Thư mục: nén ZIP trước khi tải
          </p>
        </div>
      </div>

      {/* Thông báo lỗi */}
      {clientError && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-1.5 text-xs text-destructive">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="size-3.5 shrink-0" />
            <span>{clientError}</span>
          </div>
          <button
            type="button"
            onClick={() => setClientError(null)}
            className="text-destructive/60 hover:text-destructive"
          >
            <X className="size-3" />
          </button>
        </div>
      )}

      {/* Danh sách file tối giản, sắc nét */}
      {value.length > 0 && (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {value.map((file) => {
            const docInfo = getDocumentTypeInfo(
              file.mimetype,
              file.originalName,
            );
            const DocIcon = docInfo.icon;

            return (
              <li
                key={file.id}
                className="group relative flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-background px-3 py-2 transition-all hover:border-border hover:bg-muted/20"
              >
                {/* Thông tin tệp */}
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border/60 bg-muted/50 text-muted-foreground">
                    <DocIcon className="size-3.5" strokeWidth={1.75} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <a
                      href={resolveFileUrl(file.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={file.originalName}
                      className="block truncate text-xs font-medium text-foreground hover:underline"
                    >
                      {file.originalName}
                    </a>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span className="font-mono uppercase">
                        {docInfo.label}
                      </span>
                      <span>·</span>
                      <span className="font-mono">
                        {prettyBytes(file.size)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Nút thao tác tinh gọn */}
                <div className="flex shrink-0 items-center gap-1">
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <a
                          href={resolveFileUrl(file.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex size-6 items-center justify-center rounded text-muted-foreground/60 opacity-60 transition-all group-hover:opacity-100 hover:bg-muted hover:text-foreground hover:opacity-100"
                          aria-label={`Mở xem ${file.originalName}`}
                        >
                          <ExternalLink className="size-3" strokeWidth={1.75} />
                        </a>
                      }
                    />
                    <TooltipContent>Mở tệp</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          disabled={disabled}
                          aria-label={`Xóa ${file.originalName}`}
                          onClick={() => removeFile(file.id)}
                          className="size-6 text-muted-foreground/60 transition-all hover:bg-destructive/10 hover:text-destructive"
                        >
                          <X className="size-3" strokeWidth={2} />
                        </Button>
                      }
                    />
                    <TooltipContent>Xóa tệp</TooltipContent>
                  </Tooltip>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <FileUploadProgress
        uploads={uploads}
        onRetry={retry}
        onCancel={cancel}
        className="grid grid-cols-1 gap-2 sm:grid-cols-2"
        compact
      />
    </div>
  );
}
