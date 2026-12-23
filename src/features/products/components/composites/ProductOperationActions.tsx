import type { IconProps } from '@solar-icons/react';
import {
  AddSquare,
  AltArrowDown,
  AltArrowUp,
  DangerTriangle,
  Export,
  Home,
  MenuDots,
  TrashBinTrash,
} from '@solar-icons/react';
import { Trash2 } from 'lucide-react';
import type { ComponentType } from 'react';
import { useState } from 'react';
import { ComboboxField } from '@/components/shared/composites/ComboboxField';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { TableCell, TableRow } from '@/components/ui/table';
import { useGetOperationOptions } from '@/features/operations/api';
import { bomTreeColumnCount } from '@/features/products/components/composites/EditableBomLine';
import type { UseProductOperationsResult } from '@/features/products/hooks/use-product-operations';
import type { BomLine } from '@/lib/types/bom-line.type';
import { OperationType, operationTypeLabels } from '@/lib/types/operation.type';

type OperationTypeContent = {
  icon: ComponentType<IconProps>;
  variant: 'info' | 'warning';
};

const operationTypeContent: Record<OperationType, OperationTypeContent> = {
  [OperationType.INHOUSE]: {
    icon: Home,
    variant: 'info',
  },
  [OperationType.OUTSOURCE]: {
    icon: Export,
    variant: 'warning',
  },
};

export function OperationTypeBadge({ type }: { type: OperationType }) {
  const { icon: IconComponent, variant } = operationTypeContent[type];
  return (
    <Badge variant={variant}>
      <IconComponent className="size-3" />
      {operationTypeLabels[type]}
    </Badge>
  );
}

type ProductOperationMenuProps = {
  operationName: string;
  index: number;
  count: number;
  bomLines: BomLine[];
  onMove: UseProductOperationsResult['move'];
  onRemove: () => void;
};

export function ProductOperationMenu({
  operationName,
  index,
  count,
  bomLines,
  onMove,
  onRemove,
}: ProductOperationMenuProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Thao tác công đoạn"
            >
              <MenuDots className="size-4" />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem
            disabled={index === 0}
            onClick={() => onMove(index, 'up')}
          >
            <AltArrowUp className="size-4" />
            Di chuyển lên
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={index === count - 1}
            onClick={() => onMove(index, 'down')}
          >
            <AltArrowDown className="size-4" />
            Di chuyển xuống
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setIsConfirmOpen(true)}
          >
            <TrashBinTrash className="size-4" />
            Xoá công đoạn
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Trash2 />
            </AlertDialogMedia>
            <AlertDialogTitle>Xoá công đoạn {operationName}?</AlertDialogTitle>
            <AlertDialogDescription>
              Công đoạn sẽ không còn trong quy trình của sản phẩm này. Danh mục
              công đoạn vẫn giữ nguyên.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {bomLines.length > 0 ? (
            <div className="flex gap-2 rounded-lg bg-warning-soft p-3 text-xs text-warning-ink">
              <DangerTriangle className="mt-0.5 size-4 shrink-0" />
              <div className="min-w-0 space-y-1">
                <p className="font-medium">
                  Công đoạn còn {bomLines.length} dòng, chưa xoá được.
                </p>
                <p>{bomLines.map((bomLine) => bomLine.name).join(', ')}</p>
                <p>Chuyển các dòng này sang công đoạn khác rồi xoá lại.</p>
              </div>
            </div>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={bomLines.length > 0}
              onClick={() => {
                onRemove();
                setIsConfirmOpen(false);
              }}
            >
              Xoá
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

type AddProductOperationRowProps = {
  onAdd: UseProductOperationsResult['create'];
  isPending: boolean;
};

export function AddProductOperationRow({
  onAdd,
  isPending,
}: AddProductOperationRowProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (isOpen) {
    return (
      <AddProductOperationForm
        onAdd={onAdd}
        isPending={isPending}
        onClose={() => setIsOpen(false)}
      />
    );
  }

  return (
    <TableRow className="h-12 hover:bg-transparent">
      <TableCell colSpan={bomTreeColumnCount}>
        <Button
          type="button"
          size="sm"
          className="gap-1"
          onClick={() => setIsOpen(true)}
        >
          <AddSquare className="size-3.5" />
          Thêm công đoạn
        </Button>
      </TableCell>
    </TableRow>
  );
}

type AddProductOperationFormProps = AddProductOperationRowProps & {
  onClose: () => void;
};

function AddProductOperationForm({
  onAdd,
  isPending,
  onClose,
}: AddProductOperationFormProps) {
  const operationPicker = useGetOperationOptions();
  const [operationId, setOperationId] = useState<string | undefined>();
  const [note, setNote] = useState('');
  const operationType = operationId
    ? operationPicker.typeByOperationId?.get(operationId)
    : undefined;

  function handleAdd() {
    if (!operationId) return;
    onAdd(operationId, note.trim() || undefined, onClose);
  }

  return (
    <TableRow
      className="h-14 bg-primary/5 hover:bg-primary/5"
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
    >
      <TableCell colSpan={bomTreeColumnCount}>
        <div className="flex flex-wrap items-center gap-2">
          <ComboboxField
            value={operationId}
            onValueChange={setOperationId}
            options={operationPicker.options}
            onSearchChange={operationPicker.onSearchChange}
            isPending={operationPicker.isFetching}
            emptyMessage="Không tìm thấy công đoạn"
            placeholder="Chọn công đoạn..."
            className="w-64"
          />
          {operationType ? <OperationTypeBadge type={operationType} /> : null}
          <Input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Ghi chú (tuỳ chọn)"
            className="h-9 min-w-48 flex-1 text-xs"
          />
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Hủy
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!operationId || isPending}
            onClick={handleAdd}
          >
            Thêm
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
