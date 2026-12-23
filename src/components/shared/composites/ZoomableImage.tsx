import { Gallery } from '@solar-icons/react';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { ImageLightbox } from '@/components/ui/image-lightbox';
import type { ImageFile } from '@/lib/file-url';
import { resolveFileUrl, resolveThumbnailUrl } from '@/lib/file-url';
import { cn } from '@/lib/utils';

type ZoomableImageProps = {
  image: ImageFile;
  alt: string;
  fit?: 'cover' | 'contain';
  className?: string;
  fallback?: ReactNode;
};

export function ZoomableImage({
  image,
  alt,
  fit = 'cover',
  className,
  fallback = <Gallery className="size-4 text-muted-foreground/50" />,
}: ZoomableImageProps) {
  const src = resolveFileUrl(image.url);
  const [open, setOpen] = useState(false);
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  if (brokenSrc === src) {
    return fallback;
  }

  return (
    <>
      <button
        type="button"
        title="Bấm để phóng to"
        aria-label={`Phóng to ảnh ${alt}`}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setOpen(true);
        }}
        className={cn('block size-full cursor-zoom-in', className)}
      >
        <img
          src={resolveThumbnailUrl(image)}
          alt={alt}
          loading="lazy"
          onError={() => setBrokenSrc(src)}
          className={cn(
            'size-full',
            fit === 'contain' ? 'object-contain' : 'object-cover',
          )}
        />
      </button>
      <ImageLightbox src={src} alt={alt} open={open} onOpenChange={setOpen} />
    </>
  );
}
