import { Eye } from 'lucide-react';
import { MissingFieldValue } from '@/components/shared/primitives/MissingFieldValue';
import { LinkButton } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { SupplierReturn } from '@/lib/types/supplier-return.type';

type SupplierReturnCodeCellProps = {
  code: string | null;
};

export function SupplierReturnCodeCell({ code }: SupplierReturnCodeCellProps) {
  if (code === null) {
    return <MissingFieldValue label="--" />;
  }

  return (
    <span className="font-mono text-xs font-medium text-primary">{code}</span>
  );
}

type SupplierReturnActionsCellProps = {
  supplierReturn: SupplierReturn;
};

export function SupplierReturnActionsCell({
  supplierReturn,
}: SupplierReturnActionsCellProps) {
  return (
    <div className="flex items-center justify-center gap-1.5">
      <Tooltip>
        <TooltipTrigger
          render={
            <LinkButton
              to="/manage/supplier-returns/$supplierReturnId"
              params={{ supplierReturnId: supplierReturn.id }}
              variant="outline"
              size="icon-sm"
              aria-label="Xem chi tiết"
              className="text-muted-foreground hover:border-border hover:text-primary"
            >
              <Eye className="size-3.5" />
            </LinkButton>
          }
        />
        <TooltipContent>Xem chi tiết</TooltipContent>
      </Tooltip>
    </div>
  );
}
