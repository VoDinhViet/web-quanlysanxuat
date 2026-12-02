import { createFileRoute } from "@tanstack/react-router"

import { LayoutPagePending } from "@/components/shared/layouts/LayoutPagePending"
import {
  customerGroupOptionsQueryOptions,
  customerQueryOptions,
} from "@/features/customers/api/options"
import { UpdateCustomerPage } from "@/features/customers/pages/UpdateCustomerPage"

export const Route = createFileRoute(
  "/(authed)/manage_/customers_/$customerId/update"
)({
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.query({
        ...customerQueryOptions(params.customerId),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...customerGroupOptionsQueryOptions(),
        staleTime: "static",
      }),
    ]),
  component: UpdateCustomerPage,
  pendingComponent: LayoutPagePending,
})
