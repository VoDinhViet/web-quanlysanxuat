import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { format } from 'date-fns';
import type { Cell } from 'exceljs';

import {
  INVENTORY_IMPORT_MAX_FILE_BYTES,
  INVENTORY_IMPORT_MAX_ROWS,
  inventoryImportHeaders,
} from '@/features/inventory-supplies/constants/inventory-import-template';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import { vnZone } from '@/lib/time';
import type { InventoryImportResult } from '@/lib/types/inventory-supply.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const INVALID_FILE_MESSAGE =
  'File không hợp lệ: cần dùng file Excel (.xlsx) tải từ nút "Tải file mẫu", giữ nguyên dòng tiêu đề.';
const MAX_LISTED_ERRORS = 15;

type InventoryImportRow = {
  rowNumber: number;
  itemCode?: string;
  revision?: string;
  actualQuantity: string;
  note?: string;
};

class ImportFileError extends Error {}

function validateImportFormData(formData: unknown): { file: File } {
  const file = formData instanceof FormData ? formData.get('file') : null;
  if (!(file instanceof File)) {
    throw new Error(GENERIC_ERROR_MESSAGE);
  }
  if (
    file.size > INVENTORY_IMPORT_MAX_FILE_BYTES ||
    !file.name.toLowerCase().endsWith('.xlsx')
  ) {
    throw new Error(INVALID_FILE_MESSAGE);
  }

  return { file };
}

function readQuantityCell(cell: Cell): string {
  return typeof cell.value === 'number' ? String(cell.value) : cell.text.trim();
}

async function readInventoryImportRows(
  file: File,
): Promise<InventoryImportRow[]> {
  const { default: exceljs } = await import('exceljs');
  const workbook = new exceljs.Workbook();
  await workbook.xlsx.load(await file.arrayBuffer());

  const worksheet = workbook.worksheets.at(0);
  const headerRow = worksheet?.getRow(1);
  const hasMatchingHeader = inventoryImportHeaders.every(
    (header, index) => headerRow?.getCell(index + 1).text.trim() === header,
  );
  if (!worksheet || !hasMatchingHeader) {
    throw new ImportFileError(INVALID_FILE_MESSAGE);
  }

  const importRows: InventoryImportRow[] = [];
  worksheet.eachRow((sheetRow, rowNumber) => {
    if (rowNumber === 1) return;

    const actualQuantity = readQuantityCell(sheetRow.getCell(6));
    if (actualQuantity === '') return;

    importRows.push({
      rowNumber,
      itemCode: sheetRow.getCell(1).text.trim() || undefined,
      revision: sheetRow.getCell(2).text.trim() || undefined,
      actualQuantity,
      note: sheetRow.getCell(7).text.trim() || undefined,
    });
  });

  if (importRows.length === 0) {
    throw new ImportFileError('File chưa có dòng nào điền cột "Tồn thực tế".');
  }
  if (importRows.length > INVENTORY_IMPORT_MAX_ROWS) {
    throw new ImportFileError(
      `Tối đa ${INVENTORY_IMPORT_MAX_ROWS} dòng có "Tồn thực tế" mỗi lần nhập, hãy chia file.`,
    );
  }

  return importRows;
}

function resolveImportInventoryErrorMessage(error: unknown): string {
  if (error instanceof ImportFileError) return error.message;
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return INVALID_FILE_MESSAGE;
  }

  const body = error.response?.data;

  switch (body?.errorCode) {
    case 'inventory_supply_import.error.rows_invalid': {
      const details = body.details ?? [];
      if (details.length === 0) {
        return `Tối đa ${INVENTORY_IMPORT_MAX_ROWS} dòng mỗi lần nhập.`;
      }

      const listed = details
        .slice(0, MAX_LISTED_ERRORS)
        .map((detail) => `${detail.property}: ${detail.message}`);
      const rest = details.length - listed.length;
      if (rest > 0) listed.push(`... và ${rest} lỗi khác`);

      return [
        'File còn dòng lỗi, chưa ghi sổ dòng nào. Sửa file rồi nhập lại:',
        ...listed,
      ].join('\n');
    }
    case 'auth.error.forbidden':
      return 'Bạn không có quyền nhập tồn kho từ Excel.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const importInventoryFile = createServerFn({ method: 'POST' })
  .validator(validateImportFormData)
  .handler(async ({ data }): Promise<InventoryImportResult> => {
    try {
      const importRows = await readInventoryImportRows(data.file);
      const response = await http.post<InventoryImportResult>(
        '/api/inventory-supplies/import',
        {
          rows: importRows,
          adjustmentDate: format(new Date(), 'yyyy-MM-dd', { in: vnZone }),
          note: 'Nhập tồn kho từ Excel',
        },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'importInventoryFile');

      throw new Error(resolveImportInventoryErrorMessage(error));
    }
  });
