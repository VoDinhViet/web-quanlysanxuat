import { Gallery } from '@solar-icons/react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import type { ReactNode } from 'react';

import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import { productionJobOperationsQueryOptions } from '@/features/production-jobs/api/options/production-job-operations.options';
import { productionOrderQueryOptions } from '@/features/production-orders/api';
import { itemQueryOptions } from '@/features/products/api';
import { decimalFormatter } from '@/lib/currency';
import { vnZone } from '@/lib/time';
import { formatNcrJobMarker } from '@/lib/types/ncr.type';
import type {
  ProductionJobBomItem,
  ProductionJobDetail,
} from '@/lib/types/production-job.type';
import { ProductionJobStatus } from '@/lib/types/production-job.type';
import { cn } from '@/lib/utils';

const producingStatuses = [
  ProductionJobStatus.PENDING,
  ProductionJobStatus.IN_PROGRESS,
  ProductionJobStatus.SUSPENDED,
];

type ProductionJobHeaderFactsProps = {
  job: ProductionJobDetail;
};

// Product identity beside the three numbers a planner scans, then the source documents.
export function ProductionJobHeaderFacts({
  job,
}: ProductionJobHeaderFactsProps) {
  const { data: item } = useQuery(itemQueryOptions(job.itemId));
  const { data: productionOrder, isPending: isProductionOrderPending } =
    useQuery(productionOrderQueryOptions(job.productionOrderId));
  const { data: bomItems } = useQuery(
    productionJobOperationsQueryOptions(job.id),
  );

  const unit = job.unit?.name ?? item?.unit.name;
  const jobDueDate = resolveJobDueDate(bomItems ?? []);
  const isProducing = producingStatuses.includes(job.status);
  const isDelivered = job.status === ProductionJobStatus.COMPLETED;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40">
            {item?.image ? (
              <ZoomableImage
                image={item.image}
                alt="Ảnh sản phẩm"
                fit="contain"
              />
            ) : (
              <Gallery className="size-7 text-muted-foreground/50" />
            )}
          </div>
          <div className="min-w-0 space-y-1">
            <Link
              to="/manage/products/$productId"
              params={{ productId: job.itemId }}
              search={{ tab: 'info' }}
              className="block truncate font-semibold text-foreground text-lg hover:text-primary hover:underline"
            >
              {job.item.name}
            </Link>
            <p className="font-mono text-muted-foreground text-sm">
              {job.item.code} · Rev {job.item.revision}
            </p>
            <p className="truncate text-sm">{job.partner?.name ?? '—'}</p>
            {job.ncrAction && (
              <p className="font-medium text-destructive text-xs">
                {formatNcrJobMarker(job.ncrAction)}
              </p>
            )}
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatBlock label="SL sản xuất">
            {decimalFormatter.format(job.quantity)} {unit}
          </StatBlock>
          <DateStatBlock
            label="Ngày giao hàng"
            date={job.order.dueDate}
            showCountdown={!isDelivered}
          />
          <DateStatBlock
            label="Hạn hoàn thành"
            date={jobDueDate}
            showCountdown={isProducing}
          />
        </dl>
      </div>

      <dl className="flex flex-wrap gap-y-2 divide-x divide-border/60">
        <DocumentField label="PO khách hàng">
          {job.order.buyerPoNo ?? '—'}
        </DocumentField>
        <DocumentField label="Lệnh sản xuất">
          <Link
            to="/manage/production-orders/$productionOrderId"
            params={{ productionOrderId: job.productionOrderId }}
            className="text-primary hover:underline"
          >
            {isProductionOrderPending ? '…' : (productionOrder?.code ?? '—')}
          </Link>
        </DocumentField>
        <DocumentField label="Đơn hàng">
          <Link
            to="/manage/orders/$orderId"
            params={{ orderId: job.order.id }}
            className="text-primary hover:underline"
          >
            {job.order.code}
          </Link>
        </DocumentField>
        <DocumentField label="Ngày tạo">
          {formatDate(job.createdAt)}
        </DocumentField>
      </dl>
    </div>
  );
}

function formatDate(value: string) {
  return format(parseISO(value, { in: vnZone }), 'dd/MM/yyyy');
}

// The Job has no due date of its own: it is the latest one set on its operations.
function resolveJobDueDate(bomItems: ProductionJobBomItem[]): string | null {
  const dueDates = bomItems
    .flatMap((bomItem) => bomItem.operations)
    .flatMap((operation) => operation.dueDate ?? []);

  return dueDates.sort().at(-1) ?? null;
}

type LabelledValueProps = {
  label: string;
  children: ReactNode;
};

function StatBlock({ label, children }: LabelledValueProps) {
  return (
    <div className="min-w-40 rounded-lg bg-muted/40 px-4 py-3">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="mt-1 font-semibold text-foreground text-xl tabular-nums">
        {children}
      </dd>
    </div>
  );
}

type DateStatBlockProps = {
  label: string;
  date: string | null;
  showCountdown: boolean;
};

function DateStatBlock({ label, date, showCountdown }: DateStatBlockProps) {
  if (date === null) {
    return (
      <StatBlock label={label}>
        <span className="text-muted-foreground">—</span>
      </StatBlock>
    );
  }

  const daysLeft = differenceInCalendarDays(
    parseISO(date, { in: vnZone }),
    new Date(),
    { in: vnZone },
  );

  return (
    <StatBlock label={label}>
      <span className={cn(showCountdown && daysLeft < 0 && 'text-destructive')}>
        {formatDate(date)}
      </span>
      {showCountdown && <CountdownNote daysLeft={daysLeft} />}
    </StatBlock>
  );
}

function CountdownNote({ daysLeft }: { daysLeft: number }) {
  if (daysLeft < 0) {
    return (
      <p className="font-medium text-destructive text-xs">
        Trễ {Math.abs(daysLeft)} ngày
      </p>
    );
  }

  if (daysLeft === 0) {
    return <p className="font-medium text-warning-ink text-xs">Hôm nay</p>;
  }

  return (
    <p className="font-normal text-muted-foreground text-xs">
      Còn {daysLeft} ngày
    </p>
  );
}

function DocumentField({ label, children }: LabelledValueProps) {
  return (
    <div className="px-5 first:pl-0">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="font-medium font-mono text-foreground text-sm">
        {children}
      </dd>
    </div>
  );
}
