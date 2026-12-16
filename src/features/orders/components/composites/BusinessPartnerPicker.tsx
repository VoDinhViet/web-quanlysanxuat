import { useQuery } from '@tanstack/react-query';
import { ChevronDown, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { businessPartnerQueryOptions } from '@/features/business-partners/api';
import { BusinessPartnerPickerDialog } from '@/features/orders/components/composites/BusinessPartnerPickerDialog';
import type { BusinessPartner } from '@/lib/types/business-partner.type';

export type BusinessPartnerPickerProps = {
  value: string | undefined;
  onValueChange: (value: string | undefined) => void;
  onPartnerSelect?: (partner: BusinessPartner | undefined) => void;
  onBlur?: () => void;
  isInvalid?: boolean;
  disabled?: boolean;
  onApplyAddress?: (address: string) => void;
};

export function BusinessPartnerPicker({
  value,
  onValueChange,
  onPartnerSelect,
  onBlur,
  isInvalid,
  disabled,
}: BusinessPartnerPickerProps) {
  const [open, setOpen] = useState(false);

  const partnerDetailQuery = useQuery({
    ...businessPartnerQueryOptions(value ?? ''),
    enabled: !!value,
  });

  const selectedPartner = partnerDetailQuery.data;

  function handleSelectPartner(partner: BusinessPartner) {
    onValueChange(partner.id);
    onPartnerSelect?.(partner);
    setOpen(false);
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    onValueChange(undefined);
    onPartnerSelect?.(undefined);
  }

  return (
    <>
      {value ? (
        !selectedPartner ? (
          <div className="flex h-9 w-full items-center gap-2 rounded-md border border-input bg-card px-3">
            <Skeleton className="size-4 rounded" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
        ) : (
          <div className="relative flex w-full items-center">
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              onBlur={onBlur}
              onClick={() => setOpen(true)}
              aria-invalid={isInvalid}
              className="w-full justify-between pr-14 font-normal"
            >
              <span className="truncate font-medium text-foreground">
                {selectedPartner.name}
              </span>
            </Button>
            <div className="pointer-events-none absolute right-2 flex items-center gap-0.5">
              {!disabled && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={handleClear}
                  title="Bỏ chọn"
                  aria-label="Bỏ chọn khách hàng"
                  className="pointer-events-auto text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </Button>
              )}
              <ChevronDown className="size-4 opacity-50" />
            </div>
          </div>
        )
      ) : (
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          onBlur={onBlur}
          onClick={() => setOpen(true)}
          aria-invalid={isInvalid}
          className="w-full justify-between font-normal text-muted-foreground hover:text-foreground"
        >
          <span>Chọn khách hàng...</span>
          <ChevronDown className="size-4 opacity-50" />
        </Button>
      )}

      <BusinessPartnerPickerDialog
        open={open}
        onOpenChange={setOpen}
        selectedId={value}
        onSelect={handleSelectPartner}
      />
    </>
  );
}
