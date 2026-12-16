import { Gallery } from '@solar-icons/react';

import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import type { ImageFile } from '@/lib/file-url';

export function PurchaseRequestItemImageCell({
  image,
  name,
}: {
  image?: ImageFile | null;
  name?: string;
}) {
  return (
    <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/60 bg-muted/40">
      {image ? (
        <ZoomableImage image={image} alt={name ?? 'Vật tư'} />
      ) : (
        <Gallery className="size-4 text-muted-foreground/50" />
      )}
    </div>
  );
}
