import { AltArrowDown, AltArrowRight, Gallery } from '@solar-icons/react';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';

import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import { PartnerSuppliedBadge } from '@/components/shared/primitives/PartnerSuppliedBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { BomLineType, SuppliedByParty } from '@/lib/types/bom-line.type';
import { bomLineTypeLabels } from '@/lib/types/bom-line.type';
import type { FileResource } from '@/lib/types/file.type';
import { cn } from '@/lib/utils';

type BomLineSummaryProps = {
  code: string;
  revision: string;
  name: string;
  image: FileResource | null;
  // Kind badge ("Sản phẩm" / "Vật tư"); the root product has none.
  type?: BomLineType;
  // A customer-supplied line shows "Khách cấp" in place of the kind badge.
  suppliedBy?: SuppliedByParty | null;
  // Tree guides and the expand toggle sit ahead of the image.
  leading?: ReactNode;
  // A sub-product's name links to its own BOM.
  productId?: string;
};

/** Image, code · revision, kind and name of a node in the BOM tree. */
export function BomLineSummary({
  code,
  revision,
  name,
  image,
  type,
  suppliedBy,
  leading,
  productId,
}: BomLineSummaryProps) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      {leading}
      <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/60 bg-muted/40">
        {image ? (
          <ZoomableImage image={image} alt={name} />
        ) : (
          <Gallery className="size-3.5 text-muted-foreground/50" />
        )}
      </div>
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate font-mono font-semibold text-foreground">
            {code} · {revision}
          </span>
          {suppliedBy === 'PARTNER' ? (
            <PartnerSuppliedBadge />
          ) : type ? (
            <Badge
              variant={type === 'FG' ? 'info' : 'neutral'}
              className="shrink-0"
            >
              {bomLineTypeLabels[type]}
            </Badge>
          ) : null}
        </div>
        {productId ? (
          <Link
            to="/manage/products/$productId"
            params={{ productId }}
            search={{ tab: 'boms' }}
            className="block truncate text-xs text-muted-foreground hover:text-primary hover:underline"
            title={name}
          >
            {name}
          </Link>
        ) : (
          <p className="truncate text-xs text-muted-foreground" title={name}>
            {name}
          </p>
        )}
      </div>
    </div>
  );
}

type ExpandToggleProps = {
  isExpanded: boolean;
  // false keeps the slot so codes stay aligned with lines that do expand.
  canExpand: boolean;
  onToggle: () => void;
};

export function ExpandToggle({
  isExpanded,
  canExpand,
  onToggle,
}: ExpandToggleProps) {
  if (!canExpand) {
    return <div className="w-6 shrink-0" aria-hidden="true" />;
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={isExpanded ? 'Thu gọn BOM sản phẩm' : 'Xem BOM sản phẩm'}
      aria-expanded={isExpanded}
      onClick={onToggle}
    >
      {isExpanded ? (
        <AltArrowDown className="size-3.5" />
      ) : (
        <AltArrowRight className="size-3.5" />
      )}
    </Button>
  );
}

// Level 0 is the product itself, 1 its own lines, 2+ lines of nested products.
const levelTones = ['bg-success', 'bg-info', 'bg-warning'];

export function BomLevelBadge({ level }: { level: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-foreground tabular-nums">
      <span
        className={cn(
          'size-2 rounded-full',
          levelTones[Math.min(level, levelTones.length - 1)],
        )}
      />
      {level}
    </span>
  );
}
