import type { ReactNode } from 'react';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

const visibleLinkCount = 3;

type PaymentRequestMoreLinksProps = {
  links: ReactNode[];
};

// The first links stay inline; the rest sit behind a "+N mã" popover.
export function PaymentRequestMoreLinks({
  links,
}: PaymentRequestMoreLinksProps) {
  const hiddenLinks = links.slice(visibleLinkCount);

  return (
    <div className="flex flex-wrap items-center gap-x-2">
      {links.slice(0, visibleLinkCount)}
      {hiddenLinks.length > 0 && (
        <Popover>
          <PopoverTrigger className="text-xs font-medium whitespace-nowrap text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">
            +{hiddenLinks.length} mã
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className="max-h-60 w-auto gap-1 overflow-y-auto p-3"
          >
            {hiddenLinks}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
