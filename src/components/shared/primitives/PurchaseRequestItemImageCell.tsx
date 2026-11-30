import { Gallery } from "@solar-icons/react"

import { ZoomableImage } from "@/components/shared/composites/ZoomableImage"
import { resolveFileUrl } from "@/lib/file-url"
import type { FileResource } from "@/lib/types/file.type"

export function PurchaseRequestItemImageCell({
  image,
  name,
}: {
  image?: FileResource | { url: string } | null
  name?: string
}) {
  const imageUrl = image ? resolveFileUrl(image.url) : null

  return (
    <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/60 bg-muted/40">
      {imageUrl ? (
        <ZoomableImage src={imageUrl} alt={name ?? "Vật tư"} />
      ) : (
        <Gallery className="size-4 text-muted-foreground/50" />
      )}
    </div>
  )
}
