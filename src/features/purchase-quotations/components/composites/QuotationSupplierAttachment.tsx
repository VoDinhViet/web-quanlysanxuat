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
  ACCEPTED_EVIDENCE_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  MAX_DOCUMENT_SIZE_MB,
  UploadType,
} from '@/lib/types/file.type';
import { cn } from '@/lib/utils';

type QuotationSupplierAttachmentProps = {
  value?: FileFieldValue[];
  disabled?: boolean;
  onChange?: (value: FileFieldValue[]) => void;
};

export function QuotationSupplierAttachment({
  value = [],
  disabled = false,
  onChange,
}: QuotationSupplierAttachmentProps) {
  const [clientError, setClientError] = useState<string | null>(null);
  const { uploads, upload, retry, cancel } = useFileUploads(
    UploadType.QUOTATION_SUPPLIER_EVIDENCE,
    (uploaded) => onChange?.([...value, ...uploaded]),
  );

  const { getRootProps, getInputProps, isDragActive, rootRef, inputRef } =
    useDropzone({
      accept: ACCEPTED_EVIDENCE_TYPES,
      maxSize: MAX_DOCUMENT_SIZE_BYTES,
      multiple: true,
      disabled: disabled || !onChange,
      onDropAccepted: (files) => {
        setClientError(null);
        upload(files);
      },
      onDropRejected: (rejections) =>
        setClientError(resolveDropRejectionMessage(rejections)),
    });

  usePasteToDropzone({ rootRef, inputRef, disabled: disabled || !onChange });

  const fileCount = value.length;

  return (
    <div className="space-y-2">
      {!disabled && onChange && (
        <div
          {...getRootProps({
            role: 'button',
            'aria-label': 'Tải tệp báo giá',
            className: cn(
              'relative flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-input bg-muted/20 px-3 py-2.5 text-center transition-colors outline-none hover:border-primary/60 hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring',
              isDragActive && 'border-primary bg-primary/5',
            ),
          })}
        >
          <input {...getInputProps()} />
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Paperclip className="size-3.5 text-primary" />
            <span>
              Kéo thả hoặc{' '}
              <span className="font-medium text-primary">chọn tệp</span>
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground/80">
            PDF, Ảnh, Excel, Word (tối đa {MAX_DOCUMENT_SIZE_MB}MB)
          </p>
        </div>
      )}

      {clientError && <p className="text-xs text-destructive">{clientError}</p>}

      {fileCount > 0 && (
        <ul className="max-h-32 divide-y divide-border/40 overflow-y-auto rounded-md border border-border/50 bg-background text-xs">
          {value.map((file) => (
            <QcEvidenceThumbnail
              key={file.id}
              file={file}
              disabled={disabled || !onChange}
              onRemove={(id) => {
                if (onChange) {
                  onChange(value.filter((item) => item.id !== id));
                }
              }}
            />
          ))}
        </ul>
      )}

      <FileUploadProgress uploads={uploads} onRetry={retry} onCancel={cancel} />
    </div>
  );
}
