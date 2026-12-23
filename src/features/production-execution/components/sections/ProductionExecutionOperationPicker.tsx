import { Layers, Settings, Sort } from '@solar-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { CircleAlert, Inbox } from 'lucide-react';
import type { ComponentType } from 'react';
import { useState } from 'react';
import { Surface } from '@/components/shared/layouts/Surface';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { Button, LinkButton } from '@/components/ui/button';
import { RadioGroup } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { productionExecutionOperationsQueryOptions } from '@/features/production-execution/api/options';
import {
  AllOperationsCard,
  OperationCard,
} from '@/features/production-execution/components/composites/ProductionExecutionOperationCard';
import type { OperationSort } from '@/features/production-execution/schemas/production-execution-search.schema';
import { ALL_OPERATIONS } from '@/features/production-execution/schemas/production-execution-search.schema';

const operationSortOptions: { value: OperationSort; label: string }[] = [
  { value: 'default', label: 'Thứ tự mặc định' },
  { value: 'name', label: 'Tên A → Z' },
  { value: 'remainingJobCount', label: 'Nhiều job nhất' },
];

const skeletonKeys = Array.from({ length: 12 }, (_, index) => index);

export function ProductionExecutionOperationPicker() {
  const search = useSearch({
    from: '/(authed)/manage_/production-execution/',
  });
  const navigate = useNavigate({ from: '/manage/production-execution/' });

  const operationSort: OperationSort = search.operationSort ?? 'default';
  const [isIdleShown, setIsIdleShown] = useState(false);

  const {
    data: operations = [],
    isPending,
    isError,
  } = useQuery(
    productionExecutionOperationsQueryOptions({
      q: search.q,
      partnerId: search.partnerId,
      dueDateFrom: search.dueDateFrom,
      dueDateTo: search.dueDateTo,
      operationSort: search.operationSort,
    }),
  );

  const idleOperationCount = operations.filter(
    (operation) =>
      operation.remainingJobCount === 0 &&
      operation.operationId !== search.operationId,
  ).length;
  let idleToggleLabel = `+ ${idleOperationCount} công đoạn không có job`;
  if (isIdleShown) idleToggleLabel = 'Ẩn công đoạn không có job';
  const shownOperations = operations.filter(
    (operation) =>
      isIdleShown ||
      operation.remainingJobCount > 0 ||
      operation.operationId === search.operationId,
  );

  const handleChange = (operationId: string) => {
    void navigate({
      search: (prev) => ({ ...prev, operationId, page: 1 }),
    });
  };

  const handleOperationSortChange = (value: OperationSort) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        operationSort: value === 'default' ? undefined : value,
      }),
    });
  };

  return (
    <Surface>
      <div className="flex flex-col gap-3 p-4 lg:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Layers className="size-4 text-muted-foreground" />
            Công đoạn sản xuất
            {!isPending && !isError && (
              <span className="text-muted-foreground tabular-nums">
                ({operations.length})
              </span>
            )}
          </h2>

          <div className="flex items-center gap-2">
            <Select
              items={operationSortOptions}
              value={operationSort}
              onValueChange={(value) =>
                value !== null && handleOperationSortChange(value)
              }
            >
              <SelectTrigger aria-label="Sắp xếp công đoạn" className="text-xs">
                <Sort className="size-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {operationSortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <RoutePermissionGate route="/manage/settings/operations">
              <LinkButton
                to="/manage/settings/operations"
                search={{ page: 1, limit: 10 }}
                variant="outline"
                className="text-xs"
              >
                <Settings className="size-4" />
                Quản lý công đoạn
              </LinkButton>
            </RoutePermissionGate>
          </div>
        </div>

        {isPending ? (
          <div className="flex flex-wrap gap-2">
            {skeletonKeys.map((key) => (
              <Skeleton key={key} className="h-8 w-32 rounded-full" />
            ))}
          </div>
        ) : isError ? (
          <PickerMessage
            icon={CircleAlert}
            message="Không tải được danh sách công đoạn."
          />
        ) : operations.length === 0 ? (
          <PickerMessage
            icon={Inbox}
            message="Không có công đoạn nào khớp bộ lọc, hoặc bạn chưa được phân công vào công đoạn nào."
          />
        ) : (
          <RadioGroup
            aria-label="Chọn công đoạn sản xuất"
            value={search.operationId ?? ''}
            onValueChange={handleChange}
            className="flex flex-wrap gap-2"
          >
            <AllOperationsCard
              value={ALL_OPERATIONS}
              operations={operations}
              isChecked={search.operationId === ALL_OPERATIONS}
            />
            {shownOperations.map((operation) => (
              <OperationCard
                key={operation.operationId}
                operation={operation}
                isChecked={operation.operationId === search.operationId}
              />
            ))}
            {idleOperationCount > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-muted-foreground"
                onClick={() => setIsIdleShown(!isIdleShown)}
              >
                {idleToggleLabel}
              </Button>
            )}
          </RadioGroup>
        )}
      </div>
    </Surface>
  );
}

type PickerMessageProps = {
  icon: ComponentType<{ className?: string }>;
  message: string;
};

function PickerMessage({ icon: Icon, message }: PickerMessageProps) {
  return (
    <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
      <Icon className="size-4" />
      {message}
    </div>
  );
}
