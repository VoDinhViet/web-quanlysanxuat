import { createFileRoute, notFound } from "@tanstack/react-router"
import { z } from "zod"

import { LayoutPagePending } from "@/components/shared/layouts/LayoutPagePending"
import { UpdateSupplierPage } from "@/features/suppliers/pages/UpdateSupplierPage"
import {
  supplierGroupOptionsQueryOptions,
  supplierQueryOptions,
} from "@/features/suppliers/api/options"
import { countryOptionsQueryOptions } from "@/features/countries/api"

export const Route = createFileRoute(
  "/(authed)/manage_/suppliers_/$supplierId/update"
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.supplierId).success) throw notFound()
  },
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.query({
        ...supplierQueryOptions(params.supplierId),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...supplierGroupOptionsQueryOptions(),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...countryOptionsQueryOptions(),
        staleTime: "static",
      }),
    ]),
  component: UpdateSupplierPage,
  pendingComponent: LayoutPagePending,
})
