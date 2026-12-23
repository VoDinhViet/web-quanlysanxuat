import { Spinner } from '@/components/ui/spinner';

type TableQueryLoadingProps = {
  rows: number;
};

export function TableQueryLoading({ rows }: TableQueryLoadingProps) {
  return (
    <div
      className="flex min-w-0 flex-1 items-center justify-center px-4 pb-4 lg:px-5"
      style={{ minHeight: rows * 56 + 102 }}
    >
      <Spinner className="size-8" />
    </div>
  );
}
