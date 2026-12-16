import { Camera, Paperclip } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FileUploadProgress } from '@/components/shared/composites/FileUploadProgress';
import {
  QcEvidenceThumbnail,
  resolveDropRejectionMessage,
} from '@/components/shared/composites/QcEvidenceThumbnail';
import { Button } from '@/components/ui/button';
import { useFileUploads } from '@/hooks/use-file-uploads';
import { usePasteToDropzone } from '@/hooks/use-paste-to-dropzone';
import type { FileFieldValue } from '@/lib/file-field.schema';
import type { UploadType } from '@/lib/types/file.type';
import {
  ACCEPTED_EVIDENCE_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  MAX_DOCUMENT_SIZE_MB,
} from '@/lib/types/file.type';
import { cn } from '@/lib/utils';

type EvidenceUploadFieldProps = {
  value: FileFieldValue[];
  onChange: (
    value: FileFieldValue[] | ((prev: FileFieldValue[]) => FileFieldValue[]),
  ) => void;
  // Must map to FileKind.EVIDENCE on the backend (images + documents).
  uploadType: UploadType;
  disabled?: boolean;
  // Lets the parent block submit/close while a photo is still uploading.
  onUploadingChange?: (isUploading: boolean) => void;
};

// Optional evidence attached when a warehouse document is confirmed (supplier return, stock issue):
// images and documents, same shape as JobOperationReportEvidenceField. "Chụp ảnh" opens the rear
// camera on a phone.
export function EvidenceUploadField({
  value,
  onChange,
  uploadType,
  disabled,
  onUploadingChange,
}: EvidenceUploadFieldProps) {
  const [clientError, setClientError] = useState<string | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const { uploads, isUploading, upload, retry, cancel } = useFileUploads(
    uploadType,
    (uploaded) => onChange((prev) => [...prev, ...uploaded]),
  );

  useEffect(() => {
    onUploadingChange?.(isUploading);
    return () => onUploadingChange?.(false);
  }, [isUploading, onUploadingChange]);

  const uploadFiles = (files: File[]) => {
    setClientError(null);
    upload(files);
  };

  const { getRootProps, getInputProps, isDragActive, rootRef, inputRef } =
    useDropzone({
      accept: ACCEPTED_EVIDENCE_TYPES,
      maxSize: MAX_DOCUMENT_SIZE_BYTES,
      multiple: true,
      disabled,
      onDropAccepted: uploadFiles,
      onDropRejected: (rejections) =>
        setClientError(resolveDropRejectionMessage(rejections)),
    });

  const handleCameraCapture = (event: ChangeEvent<HTMLInputElement>) => {
    const photos = Array.from(event.target.files ?? []);
    // Reset so taking the same shot again still fires `change`.
    event.target.value = '';
    if (photos.length > 0) uploadFiles(photos);
  };

  usePasteToDropzone({ rootRef, inputRef, disabled });

  return (
    <div className="@container space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="block text-xs font-medium text-foreground">
          Ảnh / file đính kèm (nếu có)
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs"
          disabled={disabled}
          onClick={() => cameraInputRef.current?.click()}
        >
          <Camera className="size-3.5" aria-hidden />
          Chụp ảnh
        </Button>
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          tabIndex={-1}
          aria-hidden
          onChange={handleCameraCapture}
        />
      </div>

      <div
        {...getRootProps({
          role: 'button',
          'aria-label': 'Tải file lên',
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
              Hỗ trợ: Ảnh, PDF, Word, Excel, PowerPoint, File nén... (tối đa{' '}
              {MAX_DOCUMENT_SIZE_MB}MB)
            </p>
          </div>
        </div>
      </div>

      {clientError && <p className="text-xs text-destructive">{clientError}</p>}

      {value.length > 0 && (
        <ul className="grid @2xl:grid-cols-2 @2xl:gap-x-6">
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

      <FileUploadProgress
        uploads={uploads}
        onRetry={retry}
        onCancel={cancel}
        className="grid @2xl:grid-cols-2 @2xl:gap-x-6"
      />
    </div>
  );
}
