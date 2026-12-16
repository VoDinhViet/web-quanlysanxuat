import { Gallery } from '@solar-icons/react';
import { Image } from '@unpic/react';
import { Camera } from 'lucide-react';
import { useState } from 'react';
import type { FileRejection } from 'react-dropzone';
import { ErrorCode, useDropzone } from 'react-dropzone';
import { ImageUploadPreview } from '@/components/shared/composites/FileUploadProgress';
import { useFileUploads } from '@/hooks/use-file-uploads';
import { usePasteToDropzone } from '@/hooks/use-paste-to-dropzone';
import type { FileFieldValue } from '@/lib/file-field.schema';
import { resolveThumbnailUrl } from '@/lib/file-url';
import {
  ACCEPTED_IMAGE_TYPES,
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
      return 'Chỉ chấp nhận định dạng JPG, PNG, WEBP, GIF.';
    case ErrorCode.FileTooLarge:
      return `Kích thước ảnh tối đa ${MAX_DOCUMENT_SIZE_MB}MB.`;
    case ErrorCode.TooManyFiles:
      return 'Chỉ được chọn 1 ảnh.';
    default:
      return rejections.length > 0 ? 'Không thể tải ảnh lên.' : null;
  }
}

type ImageUploaderProps = {
  value: FileFieldValue | null;
  onChange: (value: FileFieldValue | null) => void;
  disabled?: boolean;
};

export function ImageUploader({
  value,
  onChange,
  disabled,
}: ImageUploaderProps) {
  const [clientError, setClientError] = useState<string | null>(null);
  const { uploads, upload, retry, cancel } = useFileUploads(
    UploadType.USER_AVATAR,
    ([file]) => onChange(file),
  );

  const { getRootProps, getInputProps, isDragActive, rootRef, inputRef } =
    useDropzone({
      accept: ACCEPTED_IMAGE_TYPES,
      maxSize: MAX_DOCUMENT_SIZE_BYTES,
      multiple: false,
      disabled,
      onDropAccepted: (files) => {
        setClientError(null);
        // One image per field: a new pick replaces the one still uploading.
        uploads.forEach(cancel);
        upload(files);
      },
      onDropRejected: (rejections) =>
        setClientError(resolveDropRejectionMessage(rejections)),
    });

  usePasteToDropzone({ rootRef, inputRef, disabled });
  const uploading = uploads.at(-1);

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <span className="self-center text-xs font-medium text-foreground">
        Ảnh đại diện
      </span>

      <ImageUploadPreview
        upload={uploading}
        onRetry={retry}
        onCancel={cancel}
        overlayClassName="rounded-full"
      >
        <div
          {...getRootProps({
            role: 'button',
            'aria-label': 'Tải ảnh đại diện lên',
            className: cn(
              'relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring',
              disabled && 'pointer-events-none opacity-50',
            ),
          })}
        >
          <input {...getInputProps()} />

          <div
            className={cn(
              'flex size-32 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-input bg-muted/40 transition-colors',
              isDragActive && 'border-primary bg-primary/5',
              value?.url && 'border-0',
            )}
          >
            {value?.url ? (
              <Image
                src={resolveThumbnailUrl(value)}
                alt="Ảnh đại diện"
                layout="fullWidth"
                objectFit="cover"
                className="size-full"
              />
            ) : (
              <Gallery className="size-10 text-muted-foreground" />
            )}
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 z-10 flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md ring-2 ring-background"
          >
            <Camera className="size-4" />
          </span>
        </div>
      </ImageUploadPreview>

      <p className="text-xs text-muted-foreground">
        Kéo thả, dán hoặc bấm{' '}
        <Camera className="inline size-3 -translate-y-px" /> · JPG, PNG, WEBP,
        GIF · tối đa {MAX_DOCUMENT_SIZE_MB}MB
      </p>

      {clientError && (
        <p className="max-w-40 text-xs text-destructive">{clientError}</p>
      )}
    </div>
  );
}
