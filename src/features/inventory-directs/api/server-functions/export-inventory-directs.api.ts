import { createServerFn } from "@tanstack/react-start"
import axios from "axios"

import { toEndOfDayUtcIso } from "@/features/inventory-directs/api/server-functions/get-direct-inventory.api"
import { inventoryDirectsSearchSchema } from "@/features/inventory-directs/schemas/inventory-directs-search.schema"
import {
  arrayBufferToBase64,
  getErrorCodeFromArrayBuffer,
  getFilenameFromContentDisposition,
} from "@/lib/export"
import { http, logHttpError } from "@/lib/http"
import type { ApiErrorResponse } from "@/lib/http"

const GENERIC_ERROR_MESSAGE = "Đã có lỗi xảy ra. Vui lòng thử lại."
const defaultExportFilename = "inventory-directs.xlsx"

function resolveExportInventoryDirectsErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE
  }

  switch (getErrorCodeFromArrayBuffer(error)) {
    case "auth.error.forbidden":
      return "Bạn không có quyền xuất Excel danh sách tồn kho vật tư."
    case "export.error.too_many_rows":
      return "Danh sách có quá 10.000 dòng. Vui lòng thu hẹp bộ lọc rồi xuất lại."
    default:
      return GENERIC_ERROR_MESSAGE
  }
}

// `asOfDate` đổi sang cuối ngày giờ VN trước khi gửi, cùng cách `getDirectInventory`.
const exportInventoryDirectsParamsSchema = inventoryDirectsSearchSchema
  .pick({
    q: true,
    supplierId: true,
    itemCategoryId: true,
    status: true,
    asOfDate: true,
  })
  .transform(({ asOfDate, ...rest }) => ({
    ...rest,
    asOfDate: asOfDate ? toEndOfDayUtcIso(asOfDate) : undefined,
  }))

export type ExportInventoryDirectsResult = { base64: string; filename: string }

// `responseType: "arraybuffer"` vì server function chạy Node, không có Blob của DOM — decode
// base64 thành Blob ở client qua `downloadBase64File`. Filename đọc từ `Content-Disposition`.
export const exportInventoryDirects = createServerFn({ method: "GET" })
  .validator(exportInventoryDirectsParamsSchema)
  .handler(async ({ data }): Promise<ExportInventoryDirectsResult> => {
    try {
      const response = await http.get<ArrayBuffer>(
        "/api/inventory-directs/export",
        {
          params: data,
          responseType: "arraybuffer",
        }
      )

      const filename = getFilenameFromContentDisposition(
        response.headers["content-disposition"] as string | undefined,
        defaultExportFilename
      )

      return {
        base64: arrayBufferToBase64(response.data),
        filename,
      }
    } catch (error) {
      logHttpError(error, "exportInventoryDirects")

      throw new Error(resolveExportInventoryDirectsErrorMessage(error))
    }
  })
