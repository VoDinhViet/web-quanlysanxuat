import type { ReactNode } from 'react';

import { TableCell } from '@/components/ui/table';
import { cn } from '@/lib/utils';

const cellInset = 12;
const indent = 24;

type BomTreeCellProps = {
  trail: boolean[];
  toggle?: ReactNode;
  isOpen?: boolean;
  colSpan?: number;
  className?: string;
  children: ReactNode;
};

export function BomTreeCell({
  trail,
  toggle,
  isOpen,
  colSpan,
  className,
  children,
}: BomTreeCellProps) {
  const depth = trail.length;

  return (
    <TableCell colSpan={colSpan} className={cn('relative pl-3', className)}>
      {trail.map((hasMore, level) => (
        <TreeLines
          // biome-ignore lint/suspicious/noArrayIndexKey: a line is identified by its depth
          key={level}
          level={level}
          hasMore={hasMore}
          isOwn={level === depth - 1}
          isLeaf={!toggle}
        />
      ))}
      {isOpen ? (
        <span
          aria-hidden="true"
          className="absolute bottom-0 border-l-[1.5px] border-muted-foreground/30"
          style={{
            top: 'calc(50% + 12px)',
            left: cellInset + depth * indent + indent / 2,
          }}
        />
      ) : null}
      <div
        className="flex min-w-0 items-center gap-2"
        style={{ paddingLeft: depth * indent }}
      >
        <span className="flex w-6 shrink-0 justify-center">{toggle}</span>
        {children}
      </div>
    </TableCell>
  );
}

type TreeLinesProps = {
  level: number;
  hasMore: boolean;
  isOwn: boolean;
  isLeaf: boolean;
};

function TreeLines({ level, hasMore, isOwn, isLeaf }: TreeLinesProps) {
  const left = cellInset + level * indent + indent / 2;
  const reach = isLeaf ? indent * 1.5 : indent / 2;

  return (
    <span aria-hidden="true">
      {hasMore ? (
        <span
          className="absolute inset-y-0 border-l-[1.5px] border-muted-foreground/30"
          style={{ left }}
        />
      ) : null}
      {isOwn && !hasMore ? (
        <span
          className="absolute top-0 bottom-1/2 rounded-bl-md border-b-[1.5px] border-l-[1.5px] border-muted-foreground/30"
          style={{ left, width: reach }}
        />
      ) : null}
      {isOwn && hasMore ? (
        <span
          className="absolute top-1/2 border-t-[1.5px] border-muted-foreground/30"
          style={{ left, width: reach }}
        />
      ) : null}
    </span>
  );
}
