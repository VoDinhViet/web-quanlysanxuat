import { Trash2 } from 'lucide-react';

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
import type { BomLine } from '@/lib/types/bom-line.type';
import { bomLineTypeLabels } from '@/lib/types/bom-line.type';

type DeleteBomLineDialogProps = {
  bomLine: BomLine | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function DeleteBomLineDialog({
  bomLine,
  onOpenChange,
  onConfirm,
}: DeleteBomLineDialogProps) {
  const typeLabel = bomLine ? bomLineTypeLabels[bomLine.type] : '';

  return (
    <AlertDialog open={bomLine !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>
            Xoá {typeLabel.toLowerCase()} khỏi BOM?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {bomLine
              ? `"${bomLine.name}" (${bomLine.code} · ${bomLine.revision}) sẽ không còn trong BOM của sản phẩm này. Bản thân mã đó vẫn giữ nguyên trong danh mục.`
              : ''}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Hủy</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            Xoá
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
