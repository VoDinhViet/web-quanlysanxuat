import { useState } from "react"
import { useDebounceCallback } from "usehooks-ts"
import { Plus, RotateCw, Search } from "lucide-react"

import { Button, LinkButton } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { DateRangePicker } from "@/components/shared/composites/DateRangePicker"
import { RoutePermissionGate } from "@/components/shared/primitives/RoutePermissionGate"
import type {
  InventoryReceiptStatus,
  InventoryReceiptType,
} from "@/lib/types/inventory-receipt.type"
import {
  inventoryReceiptStatusLabels,
  inventoryReceiptTypeLabels,
} from "@/lib/types/inventory-receipt.type"
import type { InventoryReceiptsSearchSchema } from "@/features/inventory-receipts/schemas/inventory-receipts-search.schema"
import { buildOptionsFromLabels } from "@/lib/utils"

const receiptTypeOptions = [
  { value: "all", label: "Tất cả" },
  ...buildOptionsFromLabels(inventoryReceiptTypeLabels),
]

const statusOptions = [
  { value: "all", label: "Tất cả" },
  ...buildOptionsFromLabels(inventoryReceiptStatusLabels),
]

type InventoryReceiptsFilters = Pick<
  InventoryReceiptsSearchSchema,
  "q" | "receiptType" | "status" | "startDate" | "endDate"
>

type InventoryReceiptsTableFilterProps = {
  search: InventoryReceiptsFilters
  // The page owns the route, so it applies the patch to its own search params (and resets `page`).
  onSearchChange: (
    patch: Partial<InventoryReceiptsFilters>,
    replace?: boolean
  ) => void
  // Finished-goods receipts have no create screen yet, so that page hides the button.
  showCreateButton?: boolean
}

export function InventoryReceiptsTableFilter({
  search,
  onSearchChange,
  showCreateButton = true,
}: InventoryReceiptsTableFilterProps) {
  const [q, setQ] = useState(search.q ?? "")

  const handleSearch = useDebounceCallback((term: string) => {
    const trimmed = term.trim()
    onSearchChange({ q: trimmed.length > 0 ? trimmed : undefined }, true)
  }, 300)

  const handleReceiptTypeChange = (value: string) => {
    onSearchChange({
      receiptType:
        value === "all" ? undefined : (value as InventoryReceiptType),
    })
  }

  const handleStatusChange = (value: string) => {
    onSearchChange({
      status: value === "all" ? undefined : (value as InventoryReceiptStatus),
    })
  }

  const handleDateRangeChange = (
    startDate: string | undefined,
    endDate: string | undefined
  ) => {
    onSearchChange({ startDate, endDate })
  }

  const resetFilters = () => {
    handleSearch.cancel()
    setQ("")
    onSearchChange({
      q: undefined,
      receiptType: undefined,
      status: undefined,
      startDate: undefined,
      endDate: undefined,
    })
  }

  return (
    <div className="flex flex-col gap-5 bg-card px-4 py-4 lg:px-5">
      {/* Filters section — DANH SÁCH PHIẾU NHẬP KHO */}
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
        <div className="grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(14rem,1.4fr)_minmax(10rem,1fr)_minmax(10rem,1fr)_minmax(12rem,1.2fr)]">
          {/* Search input */}
          <div className="space-y-1.5 sm:col-span-2 xl:col-span-1">
            <Label
              htmlFor="nk-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="nk-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Mã phiếu, mã/tên vật tư..."
                value={q}
                onChange={(event) => {
                  setQ(event.target.value)
                  handleSearch(event.target.value)
                }}
              />
              <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          {/* Select Loại phiếu */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="nk-receipt-type"
              className="text-xs font-medium text-muted-foreground"
            >
              Loại phiếu
            </Label>
            <Select
              items={receiptTypeOptions}
              value={search.receiptType ?? "all"}
              onValueChange={(value) =>
                value !== null && handleReceiptTypeChange(value)
              }
            >
              <SelectTrigger id="nk-receipt-type" className="w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {receiptTypeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Select Trạng thái */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="nk-status"
              className="text-xs font-medium text-muted-foreground"
            >
              Trạng thái
            </Label>
            <Select
              items={statusOptions}
              value={search.status ?? "all"}
              onValueChange={(value) =>
                value !== null && handleStatusChange(value)
              }
            >
              <SelectTrigger id="nk-status" className="w-full text-xs">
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

          {/* DateRangePicker Từ ngày - Đến ngày */}
          <div className="space-y-1.5">
            <Label
              htmlFor="nk-date-range"
              className="text-xs font-medium text-muted-foreground"
            >
              Từ ngày – Đến ngày
            </Label>
            <DateRangePicker
              id="nk-date-range"
              from={search.startDate}
              to={search.endDate}
              onChange={handleDateRangeChange}
            />
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-wrap items-center justify-end gap-2 lg:ml-auto lg:w-auto lg:self-end">
          <Button
            type="button"
            variant="outline"
            className="text-xs"
            onClick={resetFilters}
          >
            <RotateCw className="size-4" />
            Xóa bộ lọc
          </Button>

          {showCreateButton && (
            <RoutePermissionGate route="/manage/inventory-receipts/create-receipt">
              <LinkButton
                to="/manage/inventory-receipts/create-receipt"
                search={{ lane: "po" }}
                className="text-xs"
              >
                <Plus className="size-3.5" />
                Tạo phiếu nhập
              </LinkButton>
            </RoutePermissionGate>
          )}
        </div>
      </div>
    </div>
  )
}
