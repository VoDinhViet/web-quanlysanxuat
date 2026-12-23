import { format, isValid, parseISO } from 'date-fns';
import { z } from 'zod';
import type { FileFieldValue } from '@/lib/file-field.schema';
import { fileFieldSchema } from '@/lib/file-field.schema';
import { vnZone } from '@/lib/time';
import { IqcResult } from '@/lib/types/iqc.type';
import type { OqcDetail } from '@/lib/types/oqc.type';
import { OqcDisposition, splitDispositions } from '@/lib/types/oqc.type';
import { roundDecimal } from '@/lib/utils';
import { emptyToUndefined, optionalEnum } from '@/lib/zod-transforms';

export const confirmOqcSchema = z
  .object({
    oqcId: z.uuid(),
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
    okQty: z.number().optional(),
    ngQty: z.number().optional(),
    dispositionNote: z
      .string()
      .trim()
      .max(500, 'Tối đa 500 ký tự')
      .transform(emptyToUndefined),
    dispositionEvidence: z.array(fileFieldSchema),
    totalQuantity: z.number(),
  })
  .superRefine((value, ctx) => {
    if (!value.disposition || !splitDispositions.includes(value.disposition)) {
      return;
    }

    if (value.ngQty === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['ngQty'],
        message: 'Vui lòng nhập SL NG',
      });
      return;
    }

    if (value.ngQty < 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['ngQty'],
        message: 'SL NG không được âm',
      });
      return;
    }

    if (value.ngQty > value.totalQuantity) {
      ctx.addIssue({
        code: 'custom',
        path: ['ngQty'],
        message: 'SL NG không được vượt quá SL lô',
      });
      return;
    }

    if (
      value.okQty === undefined ||
      roundDecimal(value.okQty + value.ngQty) !==
        roundDecimal(value.totalQuantity)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['okQty'],
        message: 'SL OK chưa được tính đúng — vui lòng nhập lại SL NG',
      });
    }
  });

export type ConfirmOqcSchema = z.input<typeof confirmOqcSchema>;

export type ConfirmOqcFormValue = {
  oqcId: string;
  inspectionDate: string;
  result: IqcResult | '';
  resultNote: string;
  qcEvidence: FileFieldValue[];
  disposition: OqcDisposition | '';
  okQty?: number;
  ngQty?: number;
  dispositionNote: string;
  dispositionEvidence: FileFieldValue[];
  totalQuantity: number;
};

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
    okQty: oqc.okQty ?? undefined,
    ngQty: oqc.ngQty ?? undefined,
    dispositionNote: oqc.dispositionNote ?? '',
    dispositionEvidence: oqc.files
      .filter((qcFile) => qcFile.kind === 'DISPOSITION_EVIDENCE')
      .map((qcFile) => qcFile.file),
    totalQuantity: oqc.quantity,
  };
}
