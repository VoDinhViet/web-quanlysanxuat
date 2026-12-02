import { createFileRoute, notFound } from "@tanstack/react-router"
import { z } from "zod"

import { LayoutPagePending } from "@/components/shared/layouts/LayoutPagePending"
import { UpdateDirectPage } from "@/features/directs/pages/UpdateDirectPage"
import { directQueryOptions } from "@/features/directs/api/options"
import { itemCategoryOptionsQueryOptions } from "@/features/item-categories/api"
import { supplierOptionsQueryOptions } from "@/features/suppliers/api"
import { unitOptionsQueryOptions } from "@/features/units/api"

export const Route = createFileRoute(
  "/(authed)/manage_/directs_/$directId/update"
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.directId).success) throw notFound()
  },
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.query({
        ...directQueryOptions(params.directId),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...unitOptionsQueryOptions(),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...itemCategoryOptionsQueryOptions(),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...supplierOptionsQueryOptions(),
        staleTime: "static",
      }),
    ]),
  component: UpdateDirectPage,
  pendingComponent: LayoutPagePending,
})
