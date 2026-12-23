import type { AxiosError } from 'axios';

import type { ApiErrorResponse } from '@/lib/http';

export const EXPORT_ROW_LIMIT = 10_000;

export function getFilenameFromContentDisposition(
  disposition: string | undefined,
  fallback: string,
): string {
  return /filename="?([^"]+)"?/.exec(disposition ?? '')?.[1] ?? fallback;
}

export function getErrorCodeFromArrayBuffer(
  error: AxiosError,
): string | undefined {
  try {
    const errorBody = JSON.parse(
      Buffer.from(error.response?.data as ArrayBuffer).toString(),
    ) as ApiErrorResponse;
    return errorBody.errorCode;
  } catch {
    return undefined;
  }
}

export function arrayBufferToBase64(data: ArrayBuffer): string {
  return Buffer.from(data).toString('base64');
}
