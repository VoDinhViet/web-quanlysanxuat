import { InfoCircle } from "@solar-icons/react"
import { cn } from "cn"
import { format, parseISO } from "date-fns"
import type { ReactNode } from "react"

import { OrderBuyerPoInlineEdit } from "@/features/orders/components/composites/OrderBuyerPoInlineEdit"
import { OrderDetailSectionCard } from "@/features/orders/components/layouts/OrderDetailSectionCard"
import { OrderStatusBadge } from "@/features/orders/components/primitives/OrderBadges"
import { currencyFormatter } from "@/lib/currency"
import { vnZone } from "@/lib/time"
import { OrderDiscountType } from "@/lib/types/order.type"
import { paymentTermShortLabels } from "@/lib/types/payment-term.type"
import type { OrderDetail } from "@/lib/types/order.type"

type OrderDetailInfoCardProps = {
  order: OrderDetail
}

// A dense 2-column record of order facts, matching the reference layout —
// "Điều khoản giao hàng" has no backing field on `OrderDetail` yet, so it
// falls back to "--" like every other field the API hasn't populated.
// "Địa chỉ"/"Mã số thuế"/"Email" read off `order.customer`; "Người liên hệ" (and its phone, falling
// back to the customer's) is the contact picked on the order (`order.customerContact`).
export function OrderDetailInfoCard({ order }: OrderDetailInfoCardProps) {
  return (
    <OrderDetailSectionCard icon={InfoCircle} title="Thông tin đơn hàng">
      <div className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
        <div className="space-y-3">
          <InfoRow label="Mã đơn hàng" value={order.code} />
          <InfoRow
            label="PO"
            value={<OrderBuyerPoInlineEdit order={order} />}
          />
          <InfoRow label="Khách hàng" value={order.customer?.name ?? "--"} />
          <InfoRow
            label="Người liên hệ"
            value={order.customerContact?.name ?? "--"}
          />
          <InfoRow label="Địa chỉ" value={order.customer?.address ?? "--"} />
          <InfoRow label="Mã số thuế" value={order.customer?.taxCode ?? "--"} />
          <InfoRow
            label="Điện thoại"
            value={
              order.customerContact?.phoneNumber ??
              order.customer?.phoneNumber ??
              "--"
            }
          />
          <InfoRow label="Email" value={order.customer?.email ?? "--"} />
        </div>

        <div className="space-y-3">
          <InfoRow
            label="Ngày đặt hàng"
            value={format(
              parseISO(order.orderDate, { in: vnZone }),
              "dd/MM/yyyy"
            )}
          />
          <InfoRow
            label="Ngày giao hàng"
            value={
              order.dueDate
                ? format(parseISO(order.dueDate, { in: vnZone }), "dd/MM/yyyy")
                : "--"
            }
          />
          <InfoRow label="Điều khoản giao hàng" value="--" />
          <InfoRow
            label="Điều khoản thanh toán"
            value={
              order.paymentTerm
                ? paymentTermShortLabels[order.paymentTerm]
                : "--"
            }
          />
          <InfoRow
            label="Chiết khấu"
            value={
              order.discountType === OrderDiscountType.PERCENT
                ? `${currencyFormatter.format(order.discountValue)}% (${currencyFormatter.format(order.discountAmount)} ${order.currency})`
                : `${currencyFormatter.format(order.discountAmount)} ${order.currency}`
            }
          />
          <InfoRow
            label="Phí vận chuyển"
            value={`${currencyFormatter.format(order.shippingFee)} ${order.currency}`}
          />
          <InfoRow
            label="Nhân viên kinh doanh"
            value={order.assignedUser?.fullName ?? "--"}
          />
          <InfoRow
            label="Trạng thái"
            value={<OrderStatusBadge tone={order.status} />}
          />
          <InfoRow label="Ghi chú" value={order.note || "--"} />
        </div>
      </div>
    </OrderDetailSectionCard>
  )
}

type InfoRowProps = {
  label: string
  value: ReactNode
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] items-baseline gap-2 text-sm">
      <dt className="truncate text-muted-foreground">{label}</dt>
      {/* `truncate` hides overflow, which would clip the focus ring of an input passed as value. */}
      <dd
        className={cn(
          "min-w-0 font-medium text-foreground",
          typeof value === "string" && "truncate"
        )}
      >
        {value}
      </dd>
    </div>
  )
}
