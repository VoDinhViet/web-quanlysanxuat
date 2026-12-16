import { FileText, RotateCw, X } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import type { ReactNode } from 'react';
import { useCallback } from 'react';
import { resolveExtension } from '@/components/shared/composites/QcEvidenceThumbnail';
import { Button } from '@/components/ui/button';
import type { FileUpload } from '@/hooks/use-file-uploads';
import { cn } from '@/lib/utils';

type UploadActions = {
  onRetry: (upload: FileUpload) => void;
  onCancel: (upload: FileUpload) => void;
};

type UploadRowProps = UploadActions & {
  upload: FileUpload;
  compact?: boolean;
};

type FileUploadProgressProps = UploadActions & {
  uploads: FileUpload[];
  className?: string;
  // Bordered small rows, like the document lists; the default is the flat evidence row.
  compact?: boolean;
};

type ImageUploadPreviewProps = UploadActions & {
  upload: FileUpload | undefined;
  // The image box itself: the dropzone and its remove button.
  children: ReactNode;
  className?: string;
  // Shape of the box being covered.
  overlayClassName?: string;
};

// The object URL lives exactly as long as the <img> that shows it.
function useFilePreviewRef(file: File) {
  return useCallback(
    (image: HTMLImageElement) => {
      const url = URL.createObjectURL(file);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
}

function resolveStatusLabel(progress: number): string {
  if (progress === 0) return 'Đang chờ';
  return progress < 100 ? `Đang tải ${progress}%` : 'Đang hoàn tất';
}

// Same shape as the uploaded row beside it, with the progress on its bottom edge.
function UploadRow({ upload, onRetry, onCancel, compact }: UploadRowProps) {
  const { file, progress, error } = upload;
  const previewRef = useFilePreviewRef(file);
  const extension = resolveExtension(file.name);

  return (
    <li
      className={cn(
        'relative flex items-center gap-3 overflow-hidden border-b border-border px-3 py-2',
        compact && 'gap-2.5 rounded-lg border border-border/60 bg-background',
        error && 'bg-destructive-soft',
      )}
    >
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground',
          compact && 'size-7 border border-border/60 bg-muted/50',
        )}
      >
        {file.type.startsWith('image/') ? (
          <img ref={previewRef} alt="" className="size-full object-cover" />
        ) : (
          <FileText className={compact ? 'size-3.5' : 'size-5'} />
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={cn(
            'block truncate text-sm font-medium text-foreground',
            compact && 'text-xs',
          )}
          title={file.name}
        >
          {file.name}
        </span>
        {error ? (
          <span className="block text-xs text-destructive-ink">{error}</span>
        ) : (
          <span className="block text-xs text-muted-foreground tabular-nums">
            {extension && `${extension} · `}
            {prettyBytes(file.size)} · {resolveStatusLabel(progress)}
          </span>
        )}
      </span>

      <span className="flex shrink-0 items-center gap-1.5">
        {error && (
          <Button
            type="button"
            variant="outline"
            size={compact ? 'xs' : 'sm'}
            className="gap-1.5 text-xs"
            aria-label={`Thử lại ${file.name}`}
            onClick={() => onRetry(upload)}
          >
            <RotateCw className="size-3.5" />
            Thử lại
          </Button>
        )}
        <Button
          type="button"
          variant={compact ? 'ghost' : 'outline'}
          size={compact ? 'icon-xs' : 'icon-sm'}
          aria-label={`Huỷ ${file.name}`}
          className="text-muted-foreground hover:border-destructive/30 hover:text-destructive"
          onClick={() => onCancel(upload)}
        >
          <X className={compact ? 'size-3' : 'size-3.5'} />
        </Button>
      </span>

      {!error && (
        <span
          role="progressbar"
          data-upload-progress
          aria-label={`Đang tải ${file.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="absolute inset-x-0 bottom-0 h-0.5 bg-muted"
        >
          <span
            className="block h-full bg-primary transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </span>
      )}
    </li>
  );
}

// One row per file still uploading or failed; uploaded files leave this list.
export function FileUploadProgress({
  uploads,
  onRetry,
  onCancel,
  className,
  compact,
}: FileUploadProgressProps) {
  if (uploads.length === 0) {
    return null;
  }

  return (
    <ul className={cn('w-full text-left', className)} aria-live="polite">
      {uploads.map((upload) => (
        <UploadRow
          key={upload.id}
          upload={upload}
          onRetry={onRetry}
          onCancel={onCancel}
          compact={compact}
        />
      ))}
    </ul>
  );
}

/**
 * Wraps a single-image box. While its file uploads, the picked image covers the
 * box, so nothing moves when the upload ends; a failure is told below the box.
 * Clicks and drops pass through to the dropzone underneath the cover.
 */
export function ImageUploadPreview({
  upload,
  onRetry,
  onCancel,
  children,
  className,
  overlayClassName,
}: ImageUploadPreviewProps) {
  return (
    <>
      <div className={cn('relative', className)}>
        {children}
        {upload && (
          <ImageUploadCover
            upload={upload}
            onCancel={onCancel}
            className={overlayClassName}
          />
        )}
      </div>

      {upload?.error && (
        <div className="flex max-w-52 flex-col items-center gap-1.5">
          <p className="text-xs text-destructive" role="alert">
            {upload.error}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 text-xs"
            aria-label={`Thử lại ${upload.file.name}`}
            onClick={() => onRetry(upload)}
          >
            <RotateCw className="size-3.5" />
            Thử lại
          </Button>
        </div>
      )}
    </>
  );
}

type ImageUploadCoverProps = {
  upload: FileUpload;
  onCancel: (upload: FileUpload) => void;
  className?: string;
};

function ImageUploadCover({
  upload,
  onCancel,
  className,
}: ImageUploadCoverProps) {
  const { file, progress, error } = upload;
  const previewRef = useFilePreviewRef(file);

  return (
    <div className="pointer-events-none absolute inset-0">
      <div
        className={cn(
          'relative size-full overflow-hidden',
          className,
          error && 'ring-2 ring-destructive/60 ring-inset',
        )}
      >
        <img ref={previewRef} alt="" className="size-full object-cover" />

        <div className="absolute inset-0 flex items-center justify-center bg-black/45">
          {!error && (
            <div
              role="progressbar"
              data-upload-progress
              aria-label={`Đang tải ${file.name}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="relative flex size-14 items-center justify-center"
            >
              <svg
                viewBox="0 0 40 40"
                fill="none"
                strokeWidth="3"
                className="absolute inset-0 -rotate-90"
                aria-hidden
              >
                <circle cx="20" cy="20" r="18" className="stroke-white/30" />
                <circle
                  cx="20"
                  cy="20"
                  r="18"
                  pathLength={100}
                  strokeDasharray={`${progress} 100`}
                  className="stroke-white transition-[stroke-dasharray] duration-300"
                />
              </svg>
              <span className="text-xs font-medium text-white tabular-nums">
                {progress}%
              </span>
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        aria-label={`Huỷ ${file.name}`}
        className="pointer-events-auto absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-colors hover:text-destructive"
        onClick={() => onCancel(upload)}
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}
