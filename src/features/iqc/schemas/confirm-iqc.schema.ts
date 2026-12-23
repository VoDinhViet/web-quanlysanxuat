import { format, isValid, parseISO } from 'date-fns';
import { z } from 'zod';
import type { FileFieldValue } from '@/lib/file-field.schema';
import { fileFieldSchema } from '@/lib/file-field.schema';
import { vnZone } from '@/lib/time';
import type { IqcDetail } from '@/lib/types/iqc.type';
import { IqcDisposition, IqcResult } from '@/lib/types/iqc.type';
import { roundDecimal } from '@/lib/utils';
import { emptyToUndefined, optionalEnum } from '@/lib/zod-transforms';

export const confirmIqcSchema = z
  .object({
    iqcId: z.uuid(),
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
    disposition: optionalEnum(IqcDisposition),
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
    if (value.result === IqcResult.PASS && value.disposition) {
      ctx.addIssue({
        code: 'custom',
        path: ['disposition'],
        message: 'Kết quả PASS thì không được chọn phương án xử lý',
      });
    }

    if (value.disposition !== IqcDisposition.SORT) {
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

    if (roundDecimal(value.ngQty) <= 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['ngQty'],
        message: 'SL NG phải lớn hơn 0. Không có hàng NG thì chọn Đạt',
      });
      return;
    }

    if (value.ngQty > value.totalQuantity) {
      ctx.addIssue({
        code: 'custom',
        path: ['ngQty'],
        message: 'SL NG không được vượt quá Tổng SL',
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

export type ConfirmIqcFormValue = {
  iqcId: string;
  inspectionDate: string;
  result: IqcResult | '';
  resultNote: string;
  qcEvidence: FileFieldValue[];
  disposition: IqcDisposition | '';
  okQty?: number;
  ngQty?: number;
  dispositionNote: string;
  dispositionEvidence: FileFieldValue[];
  totalQuantity: number;
};

export function getIqcDefaultValues(iqc: IqcDetail): ConfirmIqcFormValue {
  return {
    iqcId: iqc.id,
    inspectionDate: format(
      parseISO(iqc.inspectionDate, { in: vnZone }),
      "yyyy-MM-dd'T'HH:mm",
    ),
    result: iqc.result ?? '',
    resultNote: iqc.resultNote ?? '',
    qcEvidence: iqc.qcEvidence.map((qcFile) => qcFile.file),
    disposition: iqc.disposition ?? '',
    okQty: iqc.okQty ?? undefined,
    ngQty: iqc.ngQty ?? undefined,
    dispositionNote: iqc.dispositionNote ?? '',
    dispositionEvidence: iqc.dispositionEvidence.map((qcFile) => qcFile.file),
    totalQuantity: iqc.quantity,
  };
}
