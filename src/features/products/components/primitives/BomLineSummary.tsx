import { AltArrowDown, AltArrowRight } from '@solar-icons/react';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';

import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import { Button } from '@/components/ui/button';
import { BomImagePlaceholder } from '@/features/products/components/primitives/BomImagePlaceholder';
import type { BomNodeKind } from '@/features/products/components/primitives/bom-node-kinds';
import { bomNodeKinds } from '@/features/products/components/primitives/bom-node-kinds';
import type { FileResource } from '@/lib/types/file.type';

type BomLineSummaryProps = {
  code: string;
  revision: string;
  name: string;
  image: FileResource | null;
  kind: BomNodeKind;
  footer?: ReactNode;
  productId?: string;
};

export function BomLineSummary({
  code,
  revision,
  name,
  image,
  kind,
  footer,
  productId,
}: BomLineSummaryProps) {
  const placeholder = <BomImagePlaceholder kind={kind} />;

  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <div
        className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md"
        title={bomNodeKinds[kind].label}
      >
        {image ? (
          <ZoomableImage
            image={image}
            alt={name}
            fit="contain"
            fallback={placeholder}
          />
        ) : (
          placeholder
        )}
      </div>
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate font-mono font-semibold text-foreground">
            {code} · {revision}
          </span>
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
        {footer}
      </div>
    </div>
  );
}

type ExpandToggleProps = {
  label: string;
  isExpanded: boolean;
  onToggle: () => void;
};

export function ExpandToggle({
  label,
  isExpanded,
  onToggle,
}: ExpandToggleProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={`${isExpanded ? 'Thu gọn' : 'Mở'} ${label}`}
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
