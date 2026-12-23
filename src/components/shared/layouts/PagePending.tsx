import { Spinner } from '@/components/ui/spinner';

export function PagePending() {
  return (
    <div className="flex min-h-[calc(100svh-5.5rem)] w-full items-center justify-center p-4 sm:p-5 lg:p-6">
      <Spinner className="size-8" />
    </div>
  );
}
