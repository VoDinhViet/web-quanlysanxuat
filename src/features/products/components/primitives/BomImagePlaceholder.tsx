import type { BomNodeKind } from '@/features/products/components/primitives/bom-node-kinds';
import { bomNodeKinds } from '@/features/products/components/primitives/bom-node-kinds';
import { cn } from '@/lib/utils';

export function BomImagePlaceholder({ kind }: { kind: BomNodeKind }) {
  const { icon: KindIcon, placeholderClassName } = bomNodeKinds[kind];

  return (
    <span
      className={cn(
        'flex size-full items-center justify-center bg-linear-to-br to-card',
        placeholderClassName,
      )}
    >
      <KindIcon weight="BoldDuotone" className="size-1/2" />
    </span>
  );
}
