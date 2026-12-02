import { useEffect } from "react"
import { useNavigate, useSearch } from "@tanstack/react-router"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { maxBy } from "lodash-es"

import { Surface } from "@/components/shared/layouts/Surface"
import { TableQueryError } from "@/components/shared/primitives/TableQueryError"
import { TableQueryLoading } from "@/components/shared/primitives/TableQueryLoading"
import { ProductionExecutionJobsTable } from "@/features/production-execution/components/sections/ProductionExecutionJobsTable"
import { ProductionExecutionOperationPicker } from "@/features/production-execution/components/sections/ProductionExecutionOperationPicker"
import { ProductionExecutionJobsTableFilter } from "@/features/production-execution/components/sections/ProductionExecutionJobsTableFilter"
import { ProductionExecutionLegend } from "@/features/production-execution/components/primitives/ProductionExecutionLegend"
import { ALL_OPERATIONS } from "@/features/production-execution/schemas/production-execution-search.schema"
import {
  productionJobsByOperationQueryOptions,
  productionExecutionOperationsQueryOptions,
} from "@/features/production-execution/api/options"

export function ProductionExecutionPage() {
  const search = useSearch({
    from: "/(authed)/manage_/production-execution/",
  })
  const navigate = useNavigate({ from: "/manage/production-execution/" })
  const {
    operationId,
    limit,
    q,
    customerId,
    dueDateFrom,
    dueDateTo,
    operationSort,
  } = search

  // Chỉ để tự chọn công đoạn đầu tiên bên dưới — lưới thẻ thật nằm trong
  // ProductionExecutionOperationPicker.tsx, tự gọi lại đúng query key này (React Query dùng chung
  // cache, không gọi API 2 lần).
  const operationsQuery = useQuery(
    productionExecutionOperationsQueryOptions({
      q,
      customerId,
      dueDateFrom,
      dueDateTo,
      operationSort,
    })
  )

  // Chưa chọn công đoạn nào (lần vào đầu, hoặc bộ lọc vừa đổi khiến công đoạn cũ biến mất) → tự
  // chọn công đoạn ngay khi danh sách về. `replace` để không tạo thêm 1 bước back vô nghĩa.
  // Lần vào đầu (URL chưa có `operationId`): ưu tiên công đoạn có nhiều chi tiết sẵn sàng nhất và
  // bật bộ lọc "Sẵn sàng"; không có chi tiết nào sẵn sàng thì chọn công đoạn đầu tiên như cũ.
  useEffect(() => {
    if (operationsQuery.data === undefined) return
    // "Tất cả công đoạn" là lựa chọn hợp lệ dù không nằm trong danh sách thẻ công đoạn.
    const stillValid =
      operationId === ALL_OPERATIONS ||
      operationsQuery.data.some(
        (operation) => operation.operationId === operationId
      )
    if (stillValid) return

    const firstOperation = operationsQuery.data.at(0)
    if (firstOperation === undefined) return

    const busiestOperation = maxBy(operationsQuery.data, "waitingPartCount")
    const hasReadyParts =
      operationId === undefined && (busiestOperation?.waitingPartCount ?? 0) > 0
    const selectedOperation = hasReadyParts ? busiestOperation : firstOperation

    void navigate({
      search: (prev) => ({
        ...prev,
        operationId: selectedOperation?.operationId,
        ready: hasReadyParts ? true : prev.ready,
        page: 1,
      }),
      replace: true,
    })
  }, [operationsQuery.data, operationId, navigate])

  const jobsQuery = useQuery({
    ...productionJobsByOperationQueryOptions(search),
    enabled: Boolean(operationId),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <ProductionExecutionOperationPicker />

      <Surface contentClassName="min-h-[calc(100svh-22rem)]">
        <ProductionExecutionJobsTableFilter />

        {!operationId ? (
          <div className="flex flex-1 items-center justify-center p-10 text-center text-sm text-muted-foreground">
            Chọn một công đoạn để xem danh sách công việc.
          </div>
        ) : jobsQuery.isPending ? (
          <TableQueryLoading rows={limit} />
        ) : jobsQuery.isError ? (
          <TableQueryError
            error={jobsQuery.error.message}
            onRetry={() => void jobsQuery.refetch()}
          />
        ) : (
          <ProductionExecutionJobsTable
            rows={jobsQuery.data.data}
            pagination={jobsQuery.data.pagination}
            isPending={jobsQuery.isFetching}
            showOperation={operationId === ALL_OPERATIONS}
          />
        )}
      </Surface>

      <ProductionExecutionLegend />
    </div>
  )
}
