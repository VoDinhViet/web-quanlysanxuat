import { TableCell } from '@/components/ui/table';
import { cn } from '@/lib/utils';

type QuotationTreeGuideProps = {
  isLast?: boolean;
};

export function QuotationTreeGuide({ isLast }: QuotationTreeGuideProps) {
  return (
    <TableCell className="relative p-0">
      <span
        aria-hidden
        className={cn(
          'absolute top-0 left-[30px] w-px bg-border',
          isLast ? 'h-1/2' : 'h-full',
        )}
      />
      <span
        aria-hidden
        className="absolute top-1/2 left-[30px] h-px w-4 bg-border"
      />
    </TableCell>
  );
}
