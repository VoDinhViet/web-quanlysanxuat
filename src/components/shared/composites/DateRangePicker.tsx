import { format, parseISO } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

type DateRangePickerProps = {
  id?: string;
  from?: string;
  to?: string;
  onChange: (from: string | undefined, to: string | undefined) => void;
};

function parseRange(
  from: string | undefined,
  to: string | undefined,
): DateRange {
  return {
    from: from ? parseISO(from) : undefined,
    to: to ? parseISO(to) : undefined,
  };
}

export function DateRangePicker({
  id,
  from,
  to,
  onChange,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<DateRange>(() => parseRange(from, to));

  const handleSelect = (next: DateRange | undefined) => {
    const nextRange = next ?? { from: undefined, to: undefined };
    setRange(nextRange);

    if (nextRange.from && !nextRange.to) return;

    onChange(
      nextRange.from ? format(nextRange.from, 'yyyy-MM-dd') : undefined,
      nextRange.to ? format(nextRange.to, 'yyyy-MM-dd') : undefined,
    );
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) setRange(parseRange(from, to));
      }}
    >
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            className={cn(
              'h-9 w-full justify-start gap-2 bg-card text-sm font-normal',
              !from && 'text-muted-foreground',
            )}
          >
            <CalendarIcon className="size-4" />
            {from && to ? (
              <>
                {format(parseISO(from), 'dd/MM/yyyy')} -{' '}
                {format(parseISO(to), 'dd/MM/yyyy')}
              </>
            ) : (
              'dd/mm/yyyy - dd/mm/yyyy'
            )}
          </Button>
        }
      />
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="range"
          captionLayout="dropdown"
          defaultMonth={range.from}
          selected={range}
          onSelect={handleSelect}
          numberOfMonths={2}
          resetOnSelect
        />
      </PopoverContent>
    </Popover>
  );
}
