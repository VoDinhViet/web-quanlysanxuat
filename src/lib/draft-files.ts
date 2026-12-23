import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type { FileFieldValue } from '@/lib/file-field.schema';
import { fileFieldSchema } from '@/lib/file-field.schema';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

const MAX_DRAFT_FILES = 500;

const draftFilesSchema = z.object({
  fileIds: z.array(z.uuid()).max(MAX_DRAFT_FILES),
});

export type HoldDraftFilesResult = {
  expiresAt: string;
  missingFileIds: string[];
};

export const holdDraftFiles = createServerFn({ method: 'POST' })
  .validator(draftFilesSchema)
  .handler(async ({ data }): Promise<HoldDraftFilesResult> => {
    try {
      const response = await http.post<HoldDraftFilesResult>(
        '/api/files/drafts/hold',
        { fileIds: data.fileIds },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'holdDraftFiles');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  });

export const releaseDraftFiles = createServerFn({ method: 'POST' })
  .validator(draftFilesSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post('/api/files/drafts/release', { fileIds: data.fileIds });
    } catch (error) {
      logHttpError(error, 'releaseDraftFiles');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  });

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const prototype: unknown = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function visitFiles(
  node: unknown,
  onFile: (file: FileFieldValue) => void,
): void {
  const parsedFile = fileFieldSchema.safeParse(node);

  if (parsedFile.success) {
    onFile(parsedFile.data);
  } else if (Array.isArray(node)) {
    for (const child of node) {
      visitFiles(child, onFile);
    }
  } else if (isPlainObject(node)) {
    for (const child of Object.values(node)) {
      visitFiles(child, onFile);
    }
  }
}

export function collectDraftFileIds(values: unknown): string[] {
  const fileIds = new Set<string>();

  visitFiles(values, (file) => fileIds.add(file.id));

  return [...fileIds];
}

const REMOVED = Symbol('removed-draft-file');

function stripFiles(
  node: unknown,
  removedFileIds: ReadonlySet<string>,
): unknown {
  const parsedFile = fileFieldSchema.safeParse(node);

  if (parsedFile.success) {
    return removedFileIds.has(parsedFile.data.id) ? REMOVED : node;
  }

  if (Array.isArray(node)) {
    return node
      .map((child) => stripFiles(child, removedFileIds))
      .filter((child) => child !== REMOVED);
  }

  if (isPlainObject(node)) {
    return Object.fromEntries(
      Object.entries(node).map(([fieldName, fieldValue]) => {
        const stripped = stripFiles(fieldValue, removedFileIds);

        return [fieldName, stripped === REMOVED ? null : stripped];
      }),
    );
  }

  return node;
}

export function removeDraftFiles<TValues>(
  values: TValues,
  fileIds: readonly string[],
): TValues {
  return stripFiles(values, new Set(fileIds)) as TValues;
}
