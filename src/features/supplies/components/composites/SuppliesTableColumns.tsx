import { createColumnHelper } from "@tanstack/react-table"
import type { appTableFeatures } from "@/lib/table-features"
import { ZoomableImage } from "@/components/shared/composites/ZoomableImage"
import { Gallery } from "@solar-icons/react"
import { CircleCheck, CirclePause, Copy, Edit3 } from "lucide-react"

import { Button, LinkButton } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { PermissionGate } from "@/components/shared/primitives/PermissionGate"
import { RoutePermissionGate } from "@/components/shared/primitives/RoutePermissionGate"
import { SupplyStatusBadge } from "@/features/supplies/components/primitives/SupplyBadges"
import { CopySupplyDialog } from "@/features/supplies/components/composites/CopySupplyDialog"
import { ToggleSupplyStatusDialog } from "@/features/supplies/components/composites/ToggleSupplyStatusDialog"
import { ItemStatus } from "@/lib/types/item.type"
import { resolveFileUrl } from "@/lib/file-url"
import type { Supply } from "@/lib/types/supply.type"

const quantityFormatter = new Intl.NumberFormat("vi-VN")

const supplyColumnHelper = createColumnHelper<typeof appTableFeatures, Supply>()

export const supplyColumns = supplyColumnHelper.columns([
  supplyColumnHelper.display({
    id: "index",
    header: "#",
    cell: ({ row }) => row.index + 1,
    meta: {
      headerClassName: "w-12 text-center",
      cellClassName: "text-center text-muted-foreground",
    },
  }),
  // Combined identity cell — thumbnail + name over code reads far faster than
  // three separate image / code / name columns.
  supplyColumnHelper.display({
    id: "supply",
    header: "Vật tư",
    meta: { headerClassName: "min-w-64" },
    cell: ({ row }) => {
      const supply = row.original

      return (
        <div className="flex min-w-0 items-center gap-3 py-1">
          <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40">
            {supply.image ? (
              <ZoomableImage
                src={resolveFileUrl(supply.image.url)}
                alt={supply.name}
              />
            ) : (
              <Gallery className="size-4 text-muted-foreground/50" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-foreground">
              {supply.name}
            </p>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {supply.code}
            </p>
          </div>
        </div>
      )
    },
  }),
  supplyColumnHelper.accessor((supply) => supply.itemCategory?.name ?? "—", {
    id: "itemCategory",
    header: "Nhóm vật tư",
    meta: { headerClassName: "min-w-32" },
  }),
  supplyColumnHelper.accessor((row) => row.unit.name, {
    id: "unit",
    header: "ĐVT",
    meta: { headerClassName: "min-w-20" },
  }),
  supplyColumnHelper.accessor("minStock", {
    header: "Định mức tồn",
    meta: {
      headerClassName: "min-w-28 text-right",
      cellClassName: "text-right tabular-nums",
    },
    cell: ({ getValue }) => quantityFormatter.format(getValue()),
  }),
  supplyColumnHelper.accessor((row) => row.customer?.name ?? "—", {
    id: "customer",
    header: "Khách hàng",
    meta: { headerClassName: "min-w-32" },
    cell: ({ getValue }) => (
      <span className="text-muted-foreground">{getValue()}</span>
    ),
  }),
  supplyColumnHelper.accessor("status", {
    header: "Trạng thái",
    meta: {
      headerClassName: "min-w-28 text-center",
      cellClassName: "text-center",
    },
    cell: ({ getValue }) => <SupplyStatusBadge status={getValue()} />,
  }),
  supplyColumnHelper.display({
    id: "actions",
    header: "Thao tác",
    meta: {
      headerClassName: "min-w-44 text-center",
      cellClassName: "font-normal",
    },
    cell: ({ row }) => {
      const supply = row.original
      const isActive = supply.status === ItemStatus.ACTIVE

      return (
        <div className="flex items-center justify-center gap-1.5">
          <RoutePermissionGate route="/manage/supplies/$supplyId/update">
            <Tooltip>
              <TooltipTrigger
                render={
                  <LinkButton
                    to="/manage/supplies/$supplyId/update"
                    params={{ supplyId: supply.id }}
                    variant="outline"
                    size="icon-sm"
                    aria-label="Chỉnh sửa"
                    className="text-muted-foreground hover:border-border hover:text-primary"
                  >
                    <Edit3 className="size-3.5" />
                  </LinkButton>
                }
              />
              <TooltipContent>Chỉnh sửa</TooltipContent>
            </Tooltip>
          </RoutePermissionGate>
          <PermissionGate permission="items:copy">
            <Tooltip>
              <CopySupplyDialog
                supply={supply}
                trigger={
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label="Sao chép"
                        className="text-muted-foreground hover:border-border hover:text-primary"
                      >
                        <Copy className="size-3.5" />
                      </Button>
                    }
                  />
                }
              />
              <TooltipContent>Sao chép</TooltipContent>
            </Tooltip>
          </PermissionGate>
          <PermissionGate permission="items:update">
            <Tooltip>
              <ToggleSupplyStatusDialog
                supply={supply}
                trigger={
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label={
                          isActive ? "Ngừng sử dụng" : "Kích hoạt lại"
                        }
                        className={
                          isActive
                            ? "text-muted-foreground hover:border-warning/40 hover:text-warning"
                            : "text-muted-foreground hover:border-success/40 hover:text-success"
                        }
                      >
                        {isActive ? (
                          <CirclePause className="size-3.5" />
                        ) : (
                          <CircleCheck className="size-3.5" />
                        )}
                      </Button>
                    }
                  />
                }
              />
              <TooltipContent>
                {isActive ? "Ngừng sử dụng" : "Kích hoạt lại"}
              </TooltipContent>
            </Tooltip>
          </PermissionGate>
        </div>
      )
    },
  }),
])
