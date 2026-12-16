import { useQuery } from '@tanstack/react-query';
import { ChevronDown, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { customerQueryOptions } from '@/features/customers/api';
import { CustomerPickerDialog } from '@/features/orders/components/composites/CustomerPickerDialog';
import type { Customer } from '@/lib/types/customer.type';

export type CustomerPickerProps = {
  value: string | undefined;
  onValueChange: (value: string | undefined) => void;
  onCustomerSelect?: (customer: Customer | undefined) => void;
  onBlur?: () => void;
  isInvalid?: boolean;
  disabled?: boolean;
  onApplyAddress?: (address: string) => void;
};

export function CustomerPicker({
  value,
  onValueChange,
  onCustomerSelect,
  onBlur,
  isInvalid,
  disabled,
}: CustomerPickerProps) {
  const [open, setOpen] = useState(false);

  const customerDetailQuery = useQuery({
    ...customerQueryOptions(value ?? ''),
    enabled: !!value,
  });

  const selectedCustomer = customerDetailQuery.data;

  function handleSelectCustomer(customer: Customer) {
    onValueChange(customer.id);
    onCustomerSelect?.(customer);
    setOpen(false);
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    onValueChange(undefined);
    onCustomerSelect?.(undefined);
  }

  return (
    <>
      {value ? (
        !selectedCustomer ? (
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
                {selectedCustomer.name}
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

      <CustomerPickerDialog
        open={open}
        onOpenChange={setOpen}
        selectedId={value}
        onSelect={handleSelectCustomer}
      />
    </>
  );
}
