import { Paperclip } from 'lucide-react';
import { useState } from 'react';
import { useDropzone } from 'react-dropzone';

import { FileUploadProgress } from '@/components/shared/composites/FileUploadProgress';
import {
  QcEvidenceThumbnail,
  resolveDropRejectionMessage,
} from '@/components/shared/composites/QcEvidenceThumbnail';
import { useFileUploads } from '@/hooks/use-file-uploads';
import { usePasteToDropzone } from '@/hooks/use-paste-to-dropzone';
import type { FileFieldValue } from '@/lib/file-field.schema';
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  MAX_DOCUMENT_SIZE_MB,
  UploadType,
} from '@/lib/types/file.type';
import { cn } from '@/lib/utils';

type JobOperationReportEvidenceFieldProps = {
  value: FileFieldValue[];
  onChange: (
    value: FileFieldValue[] | ((prev: FileFieldValue[]) => FileFieldValue[]),
  ) => void;
  disabled?: boolean;
};

// "Hình ảnh (nếu có)" của form báo cáo "Nhập báo cáo" (JobOperationReportForm.tsx) — không dùng
// chung với oqc/orders (mỗi feature một cách upload/hiển thị riêng, xem OqcEvidenceCard.tsx's doc
// comment). Chỉ nhận ảnh (khác OqcEvidenceCard nhận cả PDF/DOCX/XLSX) — mockup ghi rõ "Hình ảnh",
// không phải "Tài liệu".
export function JobOperationReportEvidenceField({
  value,
  onChange,
  disabled,
}: JobOperationReportEvidenceFieldProps) {
  const [clientError, setClientError] = useState<string | null>(null);
  const { uploads, upload, retry, cancel } = useFileUploads(
    UploadType.PRODUCTION_OPERATION_EVIDENCE,
    (uploaded) => onChange((prev) => [...prev, ...uploaded]),
  );

  const { getRootProps, getInputProps, isDragActive, rootRef, inputRef } =
    useDropzone({
      accept: ACCEPTED_IMAGE_TYPES,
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

  usePasteToDropzone({ rootRef, inputRef, disabled });

  return (
    <div className="space-y-3">
      <span className="block text-xs font-medium text-foreground">
        Hình ảnh (nếu có)
      </span>

      <div
        {...getRootProps({
          role: 'button',
          'aria-label': 'Tải hình ảnh lên',
          className: cn(
            'relative w-full outline-none focus-visible:ring-2 focus-visible:ring-ring',
            disabled && 'pointer-events-none opacity-50',
          ),
        })}
      >
        <input {...getInputProps()} />

        <div
          className={cn(
            'flex min-h-16 w-full items-center gap-3 rounded-lg border-2 border-dashed border-input bg-muted/40 px-4 py-3 transition-colors hover:border-border hover:bg-muted',
            isDragActive && 'border-primary bg-primary/5',
          )}
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <Paperclip className="size-5" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="text-xs text-muted-foreground">
              Kéo thả, dán (Ctrl+V) file vào đây hoặc{' '}
              <span className="font-medium text-primary">chọn file</span>
            </p>
            <p className="text-xs text-muted-foreground">
              Hỗ trợ: JPG, PNG, WEBP, GIF (tối đa {MAX_DOCUMENT_SIZE_MB}MB)
            </p>
          </div>
        </div>
      </div>

      {clientError && <p className="text-xs text-destructive">{clientError}</p>}

      {value.length > 0 && (
        <ul>
          {value.map((file) => (
            <QcEvidenceThumbnail
              key={file.id}
              file={file}
              disabled={disabled}
              onRemove={(id) =>
                onChange((prev) => prev.filter((item) => item.id !== id))
              }
            />
          ))}
        </ul>
      )}

      <FileUploadProgress uploads={uploads} onRetry={retry} onCancel={cancel} />
    </div>
  );
}
