import { createServerFn } from '@tanstack/react-start';

import {
  IMPORT_MAX_ROWS,
  importTemplateHeaders,
} from '@/features/supplies/constants/import-supply-template';
import { logHttpError } from '@/lib/http';
import type {
  SupplyImportKey,
  SupplyImportPreviewRow,
} from '@/lib/types/supply.type';
import { supplyImportFields } from '@/lib/types/supply.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const INVALID_FILE_MESSAGE = `File không hợp lệ: cần dùng file Excel (.xlsx) theo đúng file mẫu, có dữ liệu và tối đa ${IMPORT_MAX_ROWS} dòng.`;

function validatePreviewFormData(data: unknown): { file: File } {
  const file = data instanceof FormData ? data.get('file') : null;
  if (!(file instanceof File)) {
    throw new Error(GENERIC_ERROR_MESSAGE);
  }

  return { file };
}

async function readPreviewRows(file: File): Promise<SupplyImportPreviewRow[]> {
  const { default: exceljs } = await import('exceljs');
  const { Workbook } = exceljs;
  const workbook = new Workbook();
  await workbook.xlsx.load(await file.arrayBuffer());

  const worksheet = workbook.worksheets[0];
  const headerRow = worksheet.getRow(1);
  const hasMatchingHeader = importTemplateHeaders.every((header, index) => {
    const cell = headerRow.getCell(index + 1).text.trim();
    const isOmitted = supplyImportFields[index].optionalHeader && cell === '';

    return cell === header || isOmitted;
  });
  if (!hasMatchingHeader) {
    throw new Error(INVALID_FILE_MESSAGE);
  }

  const rows: SupplyImportPreviewRow[] = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;

    const values = Object.fromEntries(
      supplyImportFields.map(({ key }, index) => [
        key,
        row.getCell(index + 1).text.trim(),
      ]),
    ) as Record<SupplyImportKey, string>;

    if (Object.values(values).some((value) => value !== '')) {
      rows.push({ rowNumber, values });
    }
  });

  if (rows.length === 0 || rows.length > IMPORT_MAX_ROWS) {
    throw new Error(INVALID_FILE_MESSAGE);
  }

  return rows;
}

export const previewImportSupplies = createServerFn({ method: 'POST' })
  .validator(validatePreviewFormData)
  .handler(async ({ data }): Promise<SupplyImportPreviewRow[]> => {
    try {
      return await readPreviewRows(data.file);
    } catch (error) {
      logHttpError(error, 'previewImportSupplies');

      throw new Error(INVALID_FILE_MESSAGE);
    }
  });
