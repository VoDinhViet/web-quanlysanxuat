import { isValid, parseISO } from 'date-fns';
import type { ZodString } from 'zod';
import { z } from 'zod';

export function optional<T extends ZodString>(schema: T) {
  return schema.transform((value) => value || undefined).optional();
}

export function optionalEnum<T extends Parameters<typeof z.enum>[0]>(
  enumObject: T,
) {
  return z
    .union([z.enum(enumObject), z.literal('')])
    .transform((value) => (value === '' ? undefined : value));
}

export function optionalEnumNullable<T extends Parameters<typeof z.enum>[0]>(
  enumObject: T,
) {
  return z
    .union([z.enum(enumObject), z.literal('')])
    .transform((value) => (value === '' ? null : value));
}

export function emptyToUndefined(value: string): string | undefined {
  return value.length > 0 ? value : undefined;
}

export function toIsoDate(value: string): string {
  return new Date(value).toISOString();
}

export function emptyToUndefinedIsoDate(value: string): string | undefined {
  return value.length > 0 ? toIsoDate(value) : undefined;
}

export function emptyToNull(value: string): string | null {
  return value.length > 0 ? value : null;
}

export function optionalEmail() {
  return z
    .string()
    .trim()
    .transform(emptyToUndefined)
    .refine((value) => !value || z.email().safeParse(value).success, {
      message: 'Email không đúng định dạng',
    });
}

export const isoDateFilter = z
  .string()
  .refine((value) => isValid(parseISO(value)), {
    message: 'Ngày không hợp lệ',
  })
  .optional()
  .catch(undefined);

export function refineOptionalEmail<TFieldName extends string>(
  fieldName: TFieldName,
) {
  return (
    value: Record<TFieldName, string | undefined>,
    ctx: z.RefinementCtx,
  ): void => {
    const email = value[fieldName];

    if (email && !z.email().safeParse(email).success) {
      ctx.addIssue({
        code: 'custom',
        path: [fieldName],
        message: 'Email không đúng định dạng',
      });
    }
  };
}
