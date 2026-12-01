import type { UserRef } from "@/lib/types/user.type"

export const OperationType = {
  INHOUSE: "INHOUSE",
  OUTSOURCE: "OUTSOURCE",
} as const

export type OperationType = (typeof OperationType)[keyof typeof OperationType]

export enum OperationStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
}

export const operationTypeLabels: Record<OperationType, string> = {
  [OperationType.INHOUSE]: "Nội bộ",
  [OperationType.OUTSOURCE]: "Gia công ngoài",
}

export const operationStatusLabels: Record<OperationStatus, string> = {
  [OperationStatus.ACTIVE]: "Đang dùng",
  [OperationStatus.INACTIVE]: "Ngừng dùng",
}

/**
 * Mirrors backend's OperationRefResDto: the picker row (GET /operations/options) and the
 * `operation` nested in a routing/BOM step. The catalog `type` here is not the step's own `type`
 * (see `ProductOperation`).
 */
export type OperationRef = {
  id: string
  code: string
  name: string
  type: OperationType
}

/** Mirrors backend's OperationResDto (GET/POST/PATCH /operations) — the full catalogue record for
 * the management screen; `OperationRef` above stays the narrow ref other features embed. */
export type Operation = OperationRef & {
  note: string | null
  status: OperationStatus
  creatorBy: UserRef | null
  createdAt: string
  updatedAt: string
}

/**
 * Mirrors backend's RoutingOperationResDto / BomOperationResDto — one step of a product or BOM item
 * routing. `type` is chosen per attachment (the same catalog operation can be Inhouse on one
 * routing and Outsource on another) — it's a top-level sibling of `operation`, matching the
 * create/update DTOs (`CreateOperationInput` etc. in use-product-operations.ts), which also take
 * `type` as a sibling of `operationId`, not nested under it.
 */
export type ProductOperation = {
  id: string
  sortOrder: number
  note: string | null
  type: OperationType
  operation: OperationRef
  createdAt: string
  updatedAt: string
}

/**
 * Format a routing's steps into a single line, e.g.
 * "1. Tiện CNC → 2. Phay CNC".
 */
export function formatOperationSequence(
  operations: ProductOperation[]
): string {
  if (operations.length === 0) return "—"
  return operations
    .map((step, idx) => `${idx + 1}. ${step.operation.name}`)
    .join(" → ")
}
