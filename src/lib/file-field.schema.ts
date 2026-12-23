import { z } from 'zod';

import { FileKind, UploadType } from '@/lib/types/file.type';

export const fileFieldSchema = z.object({
  id: z.uuid(),
  url: z.string(),
  thumbnailUrl: z.string().nullish(),
  originalName: z.string(),
  mimetype: z.string(),
  size: z.number(),
  type: z.enum(UploadType),
  kind: z.enum(FileKind),
  createdAt: z.string(),
});

export type FileFieldValue = z.infer<typeof fileFieldSchema>;

export const imageFieldSchema = fileFieldSchema.nullable();

export type FormMode = 'create' | 'update';

export function resolveApiFileId(
  file: FileFieldValue | null,
  mode: FormMode,
): string | null | undefined {
  return mode === 'create' ? file?.id : (file?.id ?? null);
}

export function resolveApiFileIds(files: FileFieldValue[]): string[] {
  return files.map((file) => file.id);
}
