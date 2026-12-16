import type { AxiosError } from 'axios';

import type { ApiErrorResponse } from '@/lib/http';

export function getFilenameFromContentDisposition(
  disposition: string | undefined,
  fallback: string,
): string {
  return /filename="?([^"]+)"?/.exec(disposition ?? '')?.[1] ?? fallback;
}

// An error response to a `responseType: "arraybuffer"` request is binary too, so its JSON body has
// to be decoded before `errorCode` can be read.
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
