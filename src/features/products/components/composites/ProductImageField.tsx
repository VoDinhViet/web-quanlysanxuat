import { Gallery } from '@solar-icons/react';
import { ImageUp, X } from 'lucide-react';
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

type ProductImageFieldProps = {
  value: FileFieldValue | null;
  onChange: (value: FileFieldValue | null) => void;
  disabled?: boolean;
  // Mặc định là ảnh sản phẩm; ảnh riêng của node BOM COMPONENT dùng lại đúng ô này với
  // `UploadType.BOM_ITEM_IMAGE` (cùng policy IMAGE phía backend, chỉ khác nhãn audit trong registry).
  uploadType?: UploadType;
};

export function ProductImageField({
  value,
  onChange,
  disabled,
  uploadType = UploadType.PRODUCT_IMAGE,
}: ProductImageFieldProps) {
  const [clientError, setClientError] = useState<string | null>(null);
  // File đã upload nhưng bị dọn (orphan sweep sau 24h nếu không gắn vào sản phẩm nào, hoặc bị
  // xoá) sẽ 404 khi hiển thị lại — bắt qua `onError` để rơi về icon thay vì ảnh vỡ trần trụi,
  // cùng idiom QcEvidenceThumbnail.tsx. Reset ngay trong lúc render khi đổi ảnh (upload mới/xoá)
  // — "adjusting state when a prop changes" theo khuyến nghị của React, không dùng effect vì
  // compiler chặn setState đồng bộ trong effect.
  const [isPreviewBroken, setIsPreviewBroken] = useState(false);
  const [prevValueId, setPrevValueId] = useState(value?.id);
  if (value?.id !== prevValueId) {
    setPrevValueId(value?.id);
    setIsPreviewBroken(false);
  }
  const { uploads, upload, retry, cancel } = useFileUploads(
    uploadType,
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
    <div className="flex flex-col items-center gap-2 text-center">
      <span className="self-start text-xs font-medium text-foreground">
        Hình ảnh
      </span>

      <ImageUploadPreview
        upload={uploading}
        onRetry={retry}
        onCancel={cancel}
        className="w-40"
        overlayClassName="rounded-lg"
      >
        <div
          {...getRootProps({
            role: 'button',
            'aria-label': 'Tải hình ảnh lên',
            className: cn(
              'w-40 outline-none focus-visible:ring-2 focus-visible:ring-ring',
              disabled && 'pointer-events-none opacity-50',
            ),
          })}
        >
          <input {...getInputProps()} />

          <div
            className={cn(
              'relative flex aspect-square w-40 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-lg border-2 border-dashed border-input bg-muted/40 p-3 text-center transition-colors',
              isDragActive && 'border-primary bg-primary/5',
              value && !isPreviewBroken && 'border-0 p-0',
            )}
          >
            {value && !isPreviewBroken ? (
              <img
                src={resolveThumbnailUrl(value)}
                alt="Hình ảnh"
                className="size-full object-cover"
                onError={() => setIsPreviewBroken(true)}
              />
            ) : value ? (
              <Gallery className="size-6 text-muted-foreground/60" />
            ) : (
              <>
                <ImageUp className="size-6 text-muted-foreground/60" />
                <p className="text-xs text-muted-foreground">
                  Kéo thả, dán (Ctrl+V) ảnh vào đây hoặc{' '}
                  <span className="font-medium text-primary">chọn file</span>
                </p>
              </>
            )}
          </div>
        </div>

        {/* Outside the dropzone root, or clicking it would reopen the picker.
            Without it there is no way to clear an image, which makes the
            update endpoint's `imageFileId: null` branch unreachable. */}
        {value && !disabled && !uploading ? (
          <button
            type="button"
            aria-label="Xóa hình ảnh"
            className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-colors hover:text-destructive"
            onClick={() => {
              setClientError(null);
              onChange(null);
            }}
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </ImageUploadPreview>

      <p className="text-xs text-muted-foreground">
        Định dạng: JPG, PNG, WEBP, GIF (tối đa {MAX_DOCUMENT_SIZE_MB}MB)
      </p>

      {clientError && (
        <p className="max-w-40 text-xs text-destructive">{clientError}</p>
      )}
    </div>
  );
}
