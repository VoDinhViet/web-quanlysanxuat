import { Button } from '@/components/ui/button';

type TableQueryErrorProps = {
  error: string;
  onRetry?: () => void;
};

export function TableQueryError({ error, onRetry }: TableQueryErrorProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center">
      <p className="max-w-md text-sm font-medium text-muted-foreground">
        {error}
      </p>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Thử lại
        </Button>
      ) : null}
    </div>
  );
}
