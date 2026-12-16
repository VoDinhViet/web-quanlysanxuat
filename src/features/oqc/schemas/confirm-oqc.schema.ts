import { format, isValid, parseISO } from 'date-fns';
import { z } from 'zod';
import type { FileFieldValue } from '@/lib/file-field.schema';
import { fileFieldSchema } from '@/lib/file-field.schema';
import { vnZone } from '@/lib/time';
import { IqcResult } from '@/lib/types/iqc.type';
import type { OqcDetail } from '@/lib/types/oqc.type';
import { OqcDisposition } from '@/lib/types/oqc.type';
import { emptyToUndefined, optionalEnum } from '@/lib/zod-transforms';

// numeric(18,3) on the backend — comparing raw floats risks 0.1+0.2 !== 0.3 style mismatches.
function scale(value: number): number {
  return Math.round(value * 1000);
}

// Wire contract for POST /api/oqc/:oqcId/confirm — the single "Lưu" button of the whole detail
// page. `totalQuantity` is FE-only (seeded from the lot's `quantity`, dropped by
// confirm-oqc.api.ts) — carried so the SORT split check below can compare against it.
export const confirmOqcSchema = z
  .object({
    oqcId: z.uuid(),
    // `<input type="datetime-local">` value — a Vietnam wall-clock time, sent as a UTC instant.
    inspectionDate: z
      .string()
      .trim()
      .refine(
        (value) =>
          value.length === 0 || isValid(parseISO(value, { in: vnZone })),
        'Ngày kiểm tra không hợp lệ',
      )
      .transform((value) =>
        value.length > 0
          ? new Date(parseISO(value, { in: vnZone })).toISOString()
          : undefined,
      ),
    result: z.enum(IqcResult),
    resultNote: z
      .string()
      .trim()
      .max(500, 'Tối đa 500 ký tự')
      .transform(emptyToUndefined),
    qcEvidence: z.array(fileFieldSchema),
    disposition: optionalEnum(OqcDisposition),
    sortOkQty: z.number().optional(),
    sortNgQty: z.number().optional(),
    dispositionNote: z
      .string()
      .trim()
      .max(500, 'Tối đa 500 ký tự')
      .transform(emptyToUndefined),
    dispositionEvidence: z.array(fileFieldSchema),
    totalQuantity: z.number(),
  })
  .superRefine((value, ctx) => {
    if (value.disposition !== OqcDisposition.SORT) return;

    if (value.sortNgQty === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['sortNgQty'],
        message: 'Vui lòng nhập SL NG',
      });
      return;
    }

    if (value.sortNgQty < 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['sortNgQty'],
        message: 'SL NG không được âm',
      });
      return;
    }

    if (value.sortNgQty > value.totalQuantity) {
      ctx.addIssue({
        code: 'custom',
        path: ['sortNgQty'],
        message: 'SL NG không được vượt quá SL lô',
      });
      return;
    }

    // sortOkQty is derived (= totalQuantity − sortNgQty) by OqcDispositionCard on every NG change.
    if (
      value.sortOkQty === undefined ||
      scale(value.sortOkQty + value.sortNgQty) !== scale(value.totalQuantity)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['sortOkQty'],
        message: 'SL OK chưa được tính đúng — vui lòng nhập lại SL NG',
      });
    }
  });

// The wire payload `confirmOqcSchema` accepts — what the mutation sends to `confirmOqc`.
export type ConfirmOqcSchema = z.input<typeof confirmOqcSchema>;

// The form's own value type, hand-written rather than derived via `z.input` — `result` and
// `disposition` both start blank (no sensible default to preselect), which `z.enum(...)`'s input
// type can't represent. `onDynamic` narrows the blank cases out before calling the mutation (see
// OqcDetailForm.tsx's useOqcDetailForm).
export type ConfirmOqcFormValue = {
  oqcId: string;
  inspectionDate: string;
  result: IqcResult | '';
  resultNote: string;
  qcEvidence: FileFieldValue[];
  disposition: OqcDisposition | '';
  sortOkQty?: number;
  sortNgQty?: number;
  dispositionNote: string;
  dispositionEvidence: FileFieldValue[];
  totalQuantity: number;
};

// Blank shape for `withForm`'s templating only (OqcResultCard/OqcDispositionCard) — the real
// values always come from `getOqcDefaultValues(oqc)` below, via `useAppForm` in
// OqcDetailForm.tsx's useOqcDetailForm.
export const confirmOqcFormDefaultValues: ConfirmOqcFormValue = {
  oqcId: '',
  inspectionDate: '',
  result: '',
  resultNote: '',
  qcEvidence: [],
  disposition: '',
  dispositionNote: '',
  dispositionEvidence: [],
  totalQuantity: 0,
};

// The page is now a form that's always editable, seeded from the saved record (not a blank
// create form) — every field prefills from `oqc`, including a row still NOT_INSPECTED (all null
// on the backend, so every field below falls back to its own blank default).
export function getOqcDefaultValues(oqc: OqcDetail): ConfirmOqcFormValue {
  return {
    oqcId: oqc.id,
    inspectionDate: format(
      parseISO(oqc.inspectionDate, { in: vnZone }),
      "yyyy-MM-dd'T'HH:mm",
    ),
    result: oqc.result ?? '',
    resultNote: oqc.resultNote ?? '',
    qcEvidence: oqc.files
      .filter((qcFile) => qcFile.kind === 'QC_EVIDENCE')
      .map((qcFile) => qcFile.file),
    disposition: oqc.disposition ?? '',
    sortOkQty: oqc.sortOkQty ?? undefined,
    sortNgQty: oqc.sortNgQty ?? undefined,
    dispositionNote: oqc.dispositionNote ?? '',
    dispositionEvidence: oqc.files
      .filter((qcFile) => qcFile.kind === 'DISPOSITION_EVIDENCE')
      .map((qcFile) => qcFile.file),
    totalQuantity: oqc.quantity,
  };
}
