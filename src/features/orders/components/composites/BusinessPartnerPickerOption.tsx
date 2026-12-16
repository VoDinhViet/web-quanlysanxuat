import { Check } from 'lucide-react';

import { BusinessPartnerPickerStatusBadge } from '@/features/orders/components/composites/BusinessPartnerPickerStatusBadge';
import type { BusinessPartner } from '@/lib/types/business-partner.type';
import { cn } from '@/lib/utils';

type BusinessPartnerPickerOptionProps = {
  partner: BusinessPartner;
  isSelected: boolean;
  onSelect: (partner: BusinessPartner) => void;
};

export function BusinessPartnerPickerOption({
  partner,
  isSelected,
  onSelect,
}: BusinessPartnerPickerOptionProps) {
  const primaryPartnerPerson =
    partner.people.find((person) => person.isPrimary) ?? partner.people.at(0);
  const phone = partner.phoneNumber || primaryPartnerPerson?.phoneNumber;

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={() => onSelect(partner)}
      className={cn(
        'group flex w-full cursor-pointer items-center justify-between gap-4 border-b border-border/60 px-3 py-3 text-left transition-colors last:border-b-0',
        'hover:bg-muted/30',
        'focus-visible:bg-muted/30 focus-visible:outline-none',
        isSelected &&
          'border-l-2 border-l-primary bg-primary/5 pl-3.5 hover:bg-muted',
      )}
    >
      {/* Thông tin chính */}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'truncate text-xs font-medium text-foreground transition-colors group-hover:text-primary',
              isSelected && 'text-primary',
            )}
          >
            {partner.name}
          </span>
          <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
            {partner.code}
          </span>
        </div>

        {/* Dòng phụ tinh gọn, dùng dấu chấm ngăn cách thay vì icon dày đặc */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          {primaryPartnerPerson?.name && (
            <span>{primaryPartnerPerson.name}</span>
          )}
          {primaryPartnerPerson?.name && (phone || partner.group.name) && (
            <span className="text-muted-foreground/40">•</span>
          )}
          {phone && <span className="font-mono">{phone}</span>}
          {phone && partner.group.name && (
            <span className="text-muted-foreground/40">•</span>
          )}
          {partner.group.name && (
            <span className="py-0.2 rounded bg-muted/60 px-1.5 text-xs text-muted-foreground">
              {partner.group.name}
            </span>
          )}
        </div>
      </div>

      {/* Trạng thái & Dấu check khi được chọn */}
      <div className="flex shrink-0 items-center gap-3">
        <BusinessPartnerPickerStatusBadge status={partner.status} />

        <div className="flex size-5 items-center justify-center">
          {isSelected && <Check className="size-4 stroke-[2.5] text-primary" />}
        </div>
      </div>
    </button>
  );
}
