import { MenuDots, TrashBinTrash } from '@solar-icons/react';
import { useRef } from 'react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { BomLine } from '@/lib/types/bom-line.type';
import type { ProductOperation } from '@/lib/types/operation.type';

type BomLineMenuProps = {
  bomLine: BomLine;
  productOperations: ProductOperation[];
  onMove: (productOperationId: string) => void;
  onEditNote: () => void;
  onDelete: () => void;
};

export function BomLineMenu({
  bomLine,
  productOperations,
  onMove,
  onEditNote,
  onDelete,
}: BomLineMenuProps) {
  const isNoteRequestedRef = useRef(false);

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open) isNoteRequestedRef.current = false;
      }}
      onOpenChangeComplete={(open) => {
        if (!open && isNoteRequestedRef.current) onEditNote();
      }}
    >
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Thao tác dòng ${bomLine.name}`}
          >
            <MenuDots className="size-4" />
          </Button>
        }
      />
      <DropdownMenuContent
        align="end"
        className="w-52"
        finalFocus={() => !isNoteRequestedRef.current}
      >
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Chuyển công đoạn</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup
              value={bomLine.productOperationId ?? ''}
              onValueChange={(productOperationId: string) => {
                if (productOperationId === bomLine.productOperationId) return;
                onMove(productOperationId);
              }}
            >
              {productOperations.map((productOperation, index) => (
                <DropdownMenuRadioItem
                  key={productOperation.id}
                  value={productOperation.id}
                  closeOnClick
                >
                  {index + 1}. {productOperation.operation.name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        {bomLine.productOperationId === null ? null : (
          <DropdownMenuItem
            onClick={() => {
              isNoteRequestedRef.current = true;
            }}
          >
            Ghi chú
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <TrashBinTrash className="size-4" />
          Xoá khỏi BOM
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
