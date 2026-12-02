import { createColumnHelper } from "@tanstack/react-table"
import type { appTableFeatures } from "@/lib/table-features"
import { ZoomableImage } from "@/components/shared/composites/ZoomableImage"
import { Gallery } from "@solar-icons/react"

import { Checkbox } from "@/components/ui/checkbox"
import { resolveFileUrl } from "@/lib/file-url"
import type { FileResource } from "@/lib/types/file.type"
import type { UnitRef } from "@/lib/types/unit.type"

// Shape an SUPPLY `Supply` row satisfies — the only picker for a BOM node's linked item now that
// COMPONENT nodes take a typed code/name instead (docs/decisions/wip-removal.md).
export type SupplyPickerRow = {
  id: string
  code: string
  name: string
  unit: UnitRef
  image: FileResource | null
  customer: { name: string } | null
}

const supplyPickerColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  SupplyPickerRow
>()

type BuildSupplyPickerColumnsArgs = {
  pickedIds: Set<string>
  disabled: boolean
  allChecked: boolean
  onToggleRow: (row: SupplyPickerRow) => void
  onToggleAll: (checked: boolean) => void
}

// Bước 1 (chọn vật tư) — chỉ còn cột chọn + thông tin item, không còn Số lượng/Ghi chú (nhập ở
// bước 2, CreateSupplyDetailsTable.tsx) từ khi dialog "Thêm vật tư" tách thành 2 bước. Own
// useReactTable columns, mirroring the repo's other checkbox-column pickers (e.g.
// PurchaseRequestCreateSupplyPickerColumns.tsx) — no shared "select column" helper exists,
// every one of these tables closes over its own checked/disabled state.
export function buildSupplyPickerColumns({
  pickedIds,
  disabled,
  allChecked,
  onToggleRow,
  onToggleAll,
}: BuildSupplyPickerColumnsArgs) {
  return supplyPickerColumnHelper.columns([
    supplyPickerColumnHelper.display({
      id: "select",
      header: () => (
        <Checkbox
          checked={allChecked}
          disabled={disabled}
          onCheckedChange={onToggleAll}
          aria-label="Chọn tất cả trang này"
        />
      ),
      meta: {
        headerClassName:
          "w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2",
        cellClassName:
          "w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2",
      },
      cell: ({ row }) => (
        <Checkbox
          checked={pickedIds.has(row.original.id)}
          disabled={disabled}
          onCheckedChange={() => onToggleRow(row.original)}
          aria-label={`Chọn ${row.original.name}`}
        />
      ),
    }),
    supplyPickerColumnHelper.display({
      id: "item",
      header: "Mã / Tên",
      meta: { headerClassName: "min-w-40" },
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/60 bg-muted/40">
            {row.original.image ? (
              <ZoomableImage
                src={resolveFileUrl(row.original.image.url)}
                alt={row.original.name}
              />
            ) : (
              <Gallery className="size-3 text-muted-foreground/50" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-mono text-xs font-semibold text-foreground">
              {row.original.code}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {row.original.name}
            </p>
          </div>
        </div>
      ),
    }),
    supplyPickerColumnHelper.accessor((row) => row.unit.name, {
      id: "unit",
      header: "ĐVT",
      meta: { headerClassName: "w-16" },
      cell: ({ getValue }) => (
        <span className="text-xs text-muted-foreground">{getValue()}</span>
      ),
    }),
    supplyPickerColumnHelper.accessor((row) => row.customer?.name ?? "—", {
      id: "customer",
      header: "Khách hàng",
      meta: { headerClassName: "min-w-24" },
      cell: ({ getValue }) => (
        <span className="text-xs text-muted-foreground">{getValue()}</span>
      ),
    }),
  ])
}
