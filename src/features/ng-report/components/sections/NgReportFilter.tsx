import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Download, RotateCw } from 'lucide-react';
import { toast } from 'sonner';
import { useDebounceValue } from 'usehooks-ts';

import { BusinessPartnerCombobox } from '@/components/shared/composites/BusinessPartnerCombobox';
import { ComboboxField } from '@/components/shared/composites/ComboboxField';
import { DateRangePicker } from '@/components/shared/composites/DateRangePicker';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { exportNgSummary } from '@/features/ng-report/api/server-functions/export-ng-summary.api';
import { useGetProductionJobOptions } from '@/features/production-jobs/api';
import { productionOrdersQueryOptions } from '@/features/production-orders/api';
import { downloadBase64File, XLSX_MIME_TYPE } from '@/lib/download-file';
import {
  ngSummaryGroupByLabels,
  ngSummaryGroupBys,
} from '@/lib/types/ng-summary.type';
import type { SelectOption } from '@/lib/utils';
import { buildOptionsFromLabels } from '@/lib/utils';

const groupByOptions: SelectOption[] = buildOptionsFromLabels(
  ngSummaryGroupByLabels,
);

export function NgReportFilter() {
  const search = useSearch({ from: '/(authed)/manage_/ng-report/' });
  const navigate = useNavigate({ from: '/manage/ng-report/' });

  const [productionOrderKeyword, setProductionOrderKeyword] = useDebounceValue(
    '',
    300,
  );
  const { data: productionOrderOptions = [], isFetching: isOrdersFetching } =
    useQuery({
      ...productionOrdersQueryOptions({
        page: 1,
        limit: 50,
        q: productionOrderKeyword.trim() || undefined,
      }),
      select: (response) =>
        response.data.map((productionOrder) => ({
          value: productionOrder.id,
          label: productionOrder.code ?? productionOrder.order.code,
        })),
    });
  const jobSearch = useGetProductionJobOptions(null);

  const exportNgSummaryFn = useServerFn(exportNgSummary);
  const { mutateAsync: exportExcel, isPending: isExporting } = useMutation({
    mutationFn: () => exportNgSummaryFn({ data: search }),
  });

  const handleExport = () => {
    toast.promise(
      exportExcel().then(({ base64, filename }) => {
        downloadBase64File(base64, filename, XLSX_MIME_TYPE);
      }),
      {
        loading: 'Đang xuất file Excel báo cáo NG...',
        success: 'Đã xuất file Excel báo cáo NG',
        error: (error) => error.message || 'Xuất file thất bại',
      },
    );
  };

  const handleGroupByChange = (value: string | null) => {
    const groupBy = ngSummaryGroupBys.find((option) => option === value);
    if (groupBy === undefined) return;
    void navigate({ search: (prev) => ({ ...prev, groupBy }) });
  };

  const resetFilters = () => {
    void navigate({ search: () => ({ groupBy: search.groupBy }) });
  };

  return (
    <div className="flex flex-col gap-3 bg-card px-4 py-4 lg:px-5 2xl:flex-row 2xl:items-end">
      <div className="grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label
            htmlFor="ng-report-group-by"
            className="text-xs font-medium text-muted-foreground"
          >
            Nhóm theo
          </Label>
          <Select
            items={groupByOptions}
            value={search.groupBy}
            onValueChange={handleGroupByChange}
          >
            <SelectTrigger id="ng-report-group-by" className="w-full text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {groupByOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label
            htmlFor="ng-report-daterange"
            className="text-xs font-medium text-muted-foreground"
          >
            Ngày phát sinh NG
          </Label>
          <DateRangePicker
            id="ng-report-daterange"
            from={search.startDate}
            to={search.endDate}
            onChange={(startDate, endDate) =>
              void navigate({
                search: (prev) => ({ ...prev, startDate, endDate }),
              })
            }
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label className="text-xs font-medium text-muted-foreground">
            Khách hàng
          </Label>
          <BusinessPartnerCombobox
            selectedPartnerId={search.customerId}
            onSelectPartner={(customerId) =>
              void navigate({ search: (prev) => ({ ...prev, customerId }) })
            }
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label
            htmlFor="ng-report-production-order"
            className="text-xs font-medium text-muted-foreground"
          >
            Lệnh sản xuất
          </Label>
          <ComboboxField
            id="ng-report-production-order"
            placeholder="Chọn LSX..."
            className="text-xs"
            value={search.productionOrderId}
            initialOption={productionOrderOptions.find(
              (option) => option.value === search.productionOrderId,
            )}
            options={productionOrderOptions}
            onSearchChange={setProductionOrderKeyword}
            isPending={isOrdersFetching}
            onValueChange={(productionOrderId) =>
              void navigate({
                search: (prev) => ({ ...prev, productionOrderId }),
              })
            }
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label
            htmlFor="ng-report-job"
            className="text-xs font-medium text-muted-foreground"
          >
            Job
          </Label>
          <ComboboxField
            id="ng-report-job"
            placeholder="Chọn Job..."
            className="text-xs"
            value={search.productionJobId}
            initialOption={jobSearch.options.find(
              (option) => option.value === search.productionJobId,
            )}
            options={jobSearch.options}
            onSearchChange={jobSearch.onSearchChange}
            isPending={jobSearch.isFetching}
            onValueChange={(productionJobId) =>
              void navigate({
                search: (prev) => ({ ...prev, productionJobId }),
              })
            }
          />
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          className="text-xs"
          disabled={isExporting}
          onClick={handleExport}
        >
          <Download className="size-4" />
          {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
        </Button>

        <Button
          type="button"
          variant="outline"
          className="text-xs"
          onClick={resetFilters}
        >
          <RotateCw className="size-3.5" />
          Xóa bộ lọc
        </Button>
      </div>
    </div>
  );
}
