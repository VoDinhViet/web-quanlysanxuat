import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { ordersQueryOptions } from '@/features/orders/api/options';
import { exportOrdersExcel } from '@/features/orders/api/server-functions/export-orders-excel.api';
import { exportOrdersSummaryPdf } from '@/features/orders/api/server-functions/export-orders-summary-pdf.api';
import { OrdersTableBulkActions } from '@/features/orders/components/composites/OrdersTableBulkActions';
import { OrderStatusLegend } from '@/features/orders/components/primitives/OrderStatusLegend';
import { OrderStatCards } from '@/features/orders/components/sections/OrderStatCards';
import { OrdersTable } from '@/features/orders/components/sections/OrdersTable';
import { OrdersTableFilter } from '@/features/orders/components/sections/OrdersTableFilter';
import {
  downloadBase64File,
  PDF_MIME_TYPE,
  XLSX_MIME_TYPE,
} from '@/lib/download-file';

export function OrdersPage() {
  // useSearch keys off the file-based route id. The loader prefetches this
  // query; it's a plain useQuery so filter/pagination changes only update the
  // table, not the whole route. Order stats are non-critical — OrderStatCards
  // reads and awaits them itself. The filter reads/writes this same route
  // search itself (its own useSearch/useNavigate) rather than through props.
  const search = useSearch({ from: '/(authed)/manage_/orders/' });

  const ordersQuery = useQuery({
    ...ordersQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  const [selectedOrderIds, setSelectedOrderIds] = useState<Set<string>>(
    () => new Set(),
  );

  // The filters (not the ids) the "select all matching" choice was made under; changing any filter
  // makes it stop matching `filterKey`, which drops the choice without an effect.
  const [allMatchingFilterKey, setAllMatchingFilterKey] = useState<
    string | null
  >(null);

  const orders = ordersQuery.data?.data ?? [];
  const totalMatching = ordersQuery.data?.pagination.totalRecords ?? 0;
  const exportFilters = {
    q: search.q,
    status: search.status,
    assignedUserId: search.assignedUserId,
    startDate: search.orderDateFrom,
    endDate: search.orderDateTo,
  };
  const filterKey = JSON.stringify(exportFilters);
  const isAllMatchingSelected = allMatchingFilterKey === filterKey;
  const selectedCount = isAllMatchingSelected
    ? totalMatching
    : selectedOrderIds.size;
  const exportParams = isAllMatchingSelected
    ? exportFilters
    : { orderIds: Array.from(selectedOrderIds) };

  const handleToggleOrder = useCallback((orderId: string) => {
    setAllMatchingFilterKey(null);
    setSelectedOrderIds((prev) => {
      const next = new Set(prev);
      if (next.has(orderId)) {
        next.delete(orderId);
      } else {
        next.add(orderId);
      }
      return next;
    });
  }, []);

  const handleToggleAll = useCallback(
    (checked: boolean) => {
      setAllMatchingFilterKey(null);
      setSelectedOrderIds((prev) => {
        const next = new Set(prev);
        for (const order of orders) {
          if (checked) {
            next.add(order.id);
          } else {
            next.delete(order.id);
          }
        }
        return next;
      });
    },
    [orders],
  );

  const handleSelectAllPage = useCallback(() => {
    setSelectedOrderIds(
      (prev) => new Set([...prev, ...orders.map((o) => o.id)]),
    );
  }, [orders]);

  // The current page is ticked too, so the rows on screen look selected.
  const handleSelectAllMatching = () => {
    handleSelectAllPage();
    setAllMatchingFilterKey(filterKey);
  };

  const handleClearSelection = useCallback(() => {
    setAllMatchingFilterKey(null);
    setSelectedOrderIds(new Set());
  }, []);

  const exportOrdersSummaryPdfFn = useServerFn(exportOrdersSummaryPdf);
  const exportOrdersExcelFn = useServerFn(exportOrdersExcel);

  const { mutateAsync: exportPdf, isPending: isExportingForm } = useMutation({
    mutationFn: () => {
      if (selectedCount === 0) {
        throw new Error(
          'Vui lòng tích chọn ít nhất 1 đơn hàng để xuất biểu mẫu.',
        );
      }
      return exportOrdersSummaryPdfFn({ data: exportParams });
    },
  });

  const handleExportOrdersForm = () => {
    toast.promise(
      exportPdf().then(({ base64, filename }) => {
        downloadBase64File(base64, filename, PDF_MIME_TYPE);
      }),
      {
        loading: 'Đang tạo biểu mẫu danh sách đơn hàng...',
        success: 'Đã xuất biểu mẫu danh sách đơn hàng (BM-03/KD)',
        error: (error) => error.message || 'Xuất file thất bại',
      },
    );
  };

  const { mutateAsync: exportExcel, isPending: isExportingExcel } = useMutation(
    {
      mutationFn: () => {
        if (selectedCount === 0) {
          throw new Error(
            'Vui lòng tích chọn ít nhất 1 đơn hàng để xuất Excel.',
          );
        }
        return exportOrdersExcelFn({ data: exportParams });
      },
    },
  );

  const handleExportOrdersExcel = () => {
    toast.promise(
      exportExcel().then(({ base64, filename }) => {
        downloadBase64File(base64, filename, XLSX_MIME_TYPE);
      }),
      {
        loading: 'Đang xuất danh sách đơn hàng ra file Excel...',
        success: 'Đã xuất danh sách đơn hàng ra file Excel',
        error: (error) => error.message || 'Xuất file thất bại',
      },
    );
  };

  const allPageChecked =
    orders.length > 0 &&
    orders.every((order) => selectedOrderIds.has(order.id));

  return (
    <div className="flex w-full flex-col gap-4 p-4 pb-20 sm:p-5 lg:p-6">
      <OrderStatCards />

      <Surface contentClassName="min-h-[calc(100svh-25rem)]">
        <OrdersTableFilter
          selectedOrderCount={selectedCount}
          onExportOrdersForm={handleExportOrdersForm}
          onExportOrdersExcel={handleExportOrdersExcel}
          onClearSelection={handleClearSelection}
          isExportingForm={isExportingForm}
          isExportingExcel={isExportingExcel}
        />

        {ordersQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : ordersQuery.isError ? (
          <TableQueryError
            error={ordersQuery.error.message}
            onRetry={() => void ordersQuery.refetch()}
          />
        ) : (
          <OrdersTable
            rows={orders}
            pagination={ordersQuery.data.pagination}
            isPending={ordersQuery.isFetching}
            selectedOrderIds={selectedOrderIds}
            onToggleOrder={handleToggleOrder}
            onToggleAll={handleToggleAll}
          />
        )}
      </Surface>

      <OrderStatusLegend />

      <OrdersTableBulkActions
        selectedCount={selectedCount}
        allPageChecked={allPageChecked}
        currentPageCount={orders.length}
        totalMatching={totalMatching}
        isAllMatchingSelected={isAllMatchingSelected}
        isExportingForm={isExportingForm}
        isExportingExcel={isExportingExcel}
        onSelectAllPage={handleSelectAllPage}
        onSelectAllMatching={handleSelectAllMatching}
        onClearSelection={handleClearSelection}
        onExportForm={handleExportOrdersForm}
        onExportExcel={handleExportOrdersExcel}
      />
    </div>
  );
}
