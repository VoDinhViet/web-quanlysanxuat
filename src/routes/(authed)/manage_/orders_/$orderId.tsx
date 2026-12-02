import { createFileRoute, notFound } from "@tanstack/react-router"
import { z } from "zod"

import { LayoutPagePending } from "@/components/shared/layouts/LayoutPagePending"
import { OrderDetailPage } from "@/features/orders/pages/OrderDetailPage"
import {
  orderItemsQueryOptions,
  orderQueryOptions,
} from "@/features/orders/api/options"

// No `validateSearch`: the page is a single continuous scroll of cards (no
// tabs), so there's no shareable UI state left to keep in the URL.
export const Route = createFileRoute("/(authed)/manage_/orders_/$orderId")({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.orderId).success) throw notFound()
  },
  loader: ({ context, params }) => {
    return Promise.all([
      context.queryClient.query({
        ...orderQueryOptions(params.orderId),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...orderItemsQueryOptions(params.orderId),
        staleTime: "static",
      }),
    ])
  },
  component: OrderDetailPage,
  pendingComponent: LayoutPagePending,
})
