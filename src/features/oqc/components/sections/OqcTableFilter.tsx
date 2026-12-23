import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Download, RotateCw, Search } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';
import { DateRangePicker } from '@/components/shared/composites/DateRangePicker';
import { DisabledAction } from '@/components/shared/primitives/DisabledAction';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { exportOqc } from '@/features/oqc/api/server-functions/export-oqc.api';
import { downloadBase64File, XLSX_MIME_TYPE } from '@/lib/download-file';
import { EXPORT_ROW_LIMIT } from '@/lib/export';
import type { IqcResult } from '@/lib/types/iqc.type';
import { iqcResultLabels } from '@/lib/types/iqc.type';
import type { OqcDisposition, OqcStatus } from '@/lib/types/oqc.type';
import { oqcDispositionLabels, oqcStatusLabels } from '@/lib/types/oqc.type';
import type { SelectOption } from '@/lib/utils';
import { buildOptionsFromLabels } from '@/lib/utils';

const resultOptions: SelectOption[] = [
  { value: 'all', label: 'Tất cả kết quả' },
  ...buildOptionsFromLabels(iqcResultLabels),
];

const statusOptions: SelectOption[] = [
  { value: 'all', label: 'Tất cả trạng thái' },
  ...buildOptionsFromLabels(oqcStatusLabels),
];

const dispositionOptions: SelectOption[] = [
  { value: 'all', label: 'Tất cả phương án xử lý' },
  ...buildOptionsFromLabels(oqcDispositionLabels),
];

type OqcTableFilterProps = {
  totalRecords: number;
};

export function OqcTableFilter({ totalRecords }: OqcTableFilterProps) {
  const search = useSearch({ from: '/(authed)/manage_/oqc/' });
  const navigate = useNavigate({ from: '/manage/oqc/' });

  const [q, setQ] = useState(search.q ?? '');

  const exportOqcFn = useServerFn(exportOqc);
  const { mutateAsync: exportExcel, isPending: isExporting } = useMutation({
    mutationFn: () => exportOqcFn({ data: search }),
  });

  const handleExport = () => {
    toast.promise(
      exportExcel().then(({ base64, filename }) => {
        downloadBase64File(base64, filename, XLSX_MIME_TYPE);
      }),
      {
        loading: 'Đang xuất file Excel OQC...',
        success: 'Đã xuất file Excel OQC',
        error: (error) => error.message || 'Xuất file thất bại',
      },
    );
  };

  const handleQChange = useDebounceCallback((term: string) => {
    const trimmed = term.trim();
    void navigate({
      search: (prev) => ({
        ...prev,
        q: trimmed.length > 0 ? trimmed : undefined,
        page: 1,
      }),
      replace: true,
    });
  }, 300);

  const handleResultChange = (value: string) => {
    const result = value === 'all' ? undefined : (value as IqcResult);
    void navigate({ search: (prev) => ({ ...prev, result, page: 1 }) });
  };

  const handleStatusChange = (value: string) => {
    const status = value === 'all' ? undefined : (value as OqcStatus);
    void navigate({ search: (prev) => ({ ...prev, status, page: 1 }) });
  };

  const handleDispositionChange = (value: string) => {
    const disposition = value === 'all' ? undefined : (value as OqcDisposition);
    void navigate({ search: (prev) => ({ ...prev, disposition, page: 1 }) });
  };

  const handleDateRangeChange = (
    startDate: string | undefined,
    endDate: string | undefined,
  ) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        startDate,
        endDate,
        page: 1,
      }),
    });
  };

  const resetFilters = () => {
    handleQChange.cancel();
    setQ('');
    void navigate({
      search: (prev) => {
        const {
          q: _q,
          result: _result,
          status: _status,
          disposition: _disposition,
          startDate: _startDate,
          endDate: _endDate,
          ...rest
        } = prev;
        return { ...rest, page: 1 };
      },
    });
  };

  return (
    <div className="flex flex-wrap items-end gap-3 bg-card px-4 py-4 lg:px-5">
      <div className="w-56 space-y-1.5">
        <Label
          htmlFor="oqc-q"
          className="text-xs font-medium text-muted-foreground"
        >
          Mã OQC
        </Label>
        <div className="relative">
          <Input
            id="oqc-q"
            className="pr-9 text-xs placeholder:text-muted-foreground/75"
            placeholder="Nhập mã OQC..."
            value={q}
            onChange={(event) => {
              setQ(event.target.value);
              handleQChange(event.target.value);
            }}
          />
          <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      <div className="flex w-36 flex-col gap-1.5">
        <Label
          htmlFor="oqc-result"
          className="text-xs font-medium text-muted-foreground"
        >
          Kết quả
        </Label>
        <Select
          items={resultOptions}
          value={search.result ?? 'all'}
          onValueChange={(value) => value !== null && handleResultChange(value)}
        >
          <SelectTrigger id="oqc-result" className="w-full text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {resultOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex w-40 flex-col gap-1.5">
        <Label
          htmlFor="oqc-status"
          className="text-xs font-medium text-muted-foreground"
        >
          Trạng thái
        </Label>
        <Select
          items={statusOptions}
          value={search.status ?? 'all'}
          onValueChange={(value) => value !== null && handleStatusChange(value)}
        >
          <SelectTrigger id="oqc-status" className="w-full text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex w-44 flex-col gap-1.5">
        <Label
          htmlFor="oqc-disposition"
          className="text-xs font-medium text-muted-foreground"
        >
          Phương án xử lý
        </Label>
        <Select
          items={dispositionOptions}
          value={search.disposition ?? 'all'}
          onValueChange={(value) =>
            value !== null && handleDispositionChange(value)
          }
        >
          <SelectTrigger id="oqc-disposition" className="w-full text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {dispositionOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="w-56 space-y-1.5">
        <Label
          htmlFor="oqc-daterange"
          className="text-xs font-medium text-muted-foreground"
        >
          Từ ngày – Đến ngày
        </Label>
        <DateRangePicker
          id="oqc-daterange"
          from={search.startDate}
          to={search.endDate}
          onChange={handleDateRangeChange}
        />
      </div>

      <Button
        type="button"
        variant="outline"
        className="gap-1.5 text-xs"
        onClick={resetFilters}
      >
        <RotateCw className="size-3.5" />
        Xóa bộ lọc
      </Button>

      {totalRecords > EXPORT_ROW_LIMIT ? (
        <DisabledAction
          label="Xuất Excel"
          hint="quá 10.000 dòng, hãy thu hẹp bộ lọc"
          size="default"
          className="text-xs"
        >
          <Download className="size-3.5" />
          Xuất Excel
        </DisabledAction>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="gap-1.5 text-xs"
          disabled={isExporting}
          onClick={handleExport}
        >
          <Download className="size-3.5" />
          {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
        </Button>
      )}
    </div>
  );
}
