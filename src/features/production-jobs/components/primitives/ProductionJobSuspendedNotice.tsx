import { DangerTriangle } from '@solar-icons/react';

import { LinkButton } from '@/components/ui/button';

type ProductionJobSuspendedNoticeProps = {
  productionJobId: string;
};

// Job SUSPENDED: an operation NCR is undecided, or NG went over the allowance with no NCR yet.
export function ProductionJobSuspendedNotice({
  productionJobId,
}: ProductionJobSuspendedNoticeProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-destructive/10 px-3 py-2 text-xs">
      <div className="flex min-w-0 items-center gap-2.5">
        <DangerTriangle className="size-4 shrink-0 text-destructive" />
        <p className="min-w-0 text-muted-foreground">
          <span className="font-medium text-foreground">Job đang treo.</span>{' '}
          Không báo cáo, đóng hay mở lại công đoạn được cho tới khi NCR công
          đoạn được duyệt hoặc NG vượt mức được lập NCR.
        </p>
      </div>
      <LinkButton
        to="/manage/ncrs"
        search={{ page: 1, limit: 10, productionJobId }}
        variant="outline"
        size="sm"
        className="text-xs"
      >
        Xem NCR của Job
      </LinkButton>
    </div>
  );
}
