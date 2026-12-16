import { createServerFn } from '@tanstack/react-start';
import type { AxiosError } from 'axios';
import axios from 'axios';
import pLimit from 'p-limit';
import { toast } from 'sonner';
import { z } from 'zod';

import { API_BASE_URL, UPLOAD_TIMEOUT_MS } from '@/lib/constants';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { FileResource } from '@/lib/types/file.type';
import { UploadType } from '@/lib/types/file.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

const uploadQueue = pLimit(2);
// Queued or running upload -> the page it was started on. A cancelled one stays in
// the queue until its turn, so it is told apart by its aborted signal.
const pathBySignal = new Map<AbortSignal, string>();

type UploadFileOptions = {
  type: UploadType;
  onProgress: (percent: number) => void;
  signal: AbortSignal;
};

// The access token lives in an httpOnly cookie, so the web server asks for the
// ticket that lets the browser send the file to the API itself.
const createUploadTicket = createServerFn({ method: 'POST' })
  .validator(z.enum(UploadType))
  .handler(async ({ data }): Promise<string> => {
    try {
      const response = await http.post<{ ticket: string }>(
        '/api/files/upload-tickets',
        { type: data },
      );

      return response.data.ticket;
    } catch (error) {
      logHttpError(error, 'createUploadTicket');
      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  });

function resolveUploadFileErrorMessage(
  error: AxiosError<ApiErrorResponse>,
): string {
  if (!error.response) {
    return 'Mất kết nối hoặc tải quá lâu. Vui lòng thử lại.';
  }

  switch (error.response.data.errorCode) {
    case 'upload.error.file_empty':
      return 'File rỗng (0 byte).';
    case 'upload.error.file_content_mismatch':
      return 'Nội dung file không khớp với định dạng.';
    case 'upload.error.file_type_not_allowed':
    case 'upload.error.invalid_file':
      return 'Định dạng file không hợp lệ.';
    case 'upload.error.file_too_large':
      return 'Kích thước file vượt quá giới hạn cho phép.';
    case 'upload.error.ticket_invalid':
      return 'Phiên tải lên đã hết hạn. Vui lòng thử lại.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

/**
 * The one upload path for every screen. The original file goes from the browser
 * straight to the API, byte for byte: no compression, no second hop through the
 * web server.
 */
export async function uploadFile(
  file: File,
  { type, onProgress, signal }: UploadFileOptions,
): Promise<FileResource> {
  // Refused before sending: the answer would only arrive after the whole upload.
  if (file.type === 'image/heic' || file.type === 'image/heif') {
    throw new Error('Ảnh HEIC chưa được hỗ trợ. Vui lòng dùng JPG hoặc PNG.');
  }

  pathBySignal.set(signal, window.location.pathname);
  return uploadQueue(async () => {
    signal.throwIfAborted();
    // Offline, the call fails with the browser's own English message.
    const ticket = await createUploadTicket({ data: type }).catch(() => {
      throw new Error('Mất kết nối hoặc tải quá lâu. Vui lòng thử lại.');
    });
    const body = new FormData();
    body.append('file', file);

    try {
      const response = await axios.post<FileResource>(
        `${API_BASE_URL}/api/files`,
        body,
        {
          params: { type },
          headers: { 'X-Upload-Ticket': ticket },
          timeout: UPLOAD_TIMEOUT_MS,
          signal,
          onUploadProgress: ({ progress = 0 }) =>
            onProgress(Math.round(progress * 100)),
        },
      );

      return response.data;
    } catch (error) {
      throw axios.isAxiosError<ApiErrorResponse>(error)
        ? new Error(resolveUploadFileErrorMessage(error))
        : error;
    }
  }).finally(() => pathBySignal.delete(signal));
}

/**
 * True while a file of this page is queued or uploading; nothing must be saved
 * then. An upload left behind on another page blocks nothing here.
 */
export function hasPendingUploads(): boolean {
  const count = [...pathBySignal].filter(
    ([signal, path]) => !signal.aborted && path === window.location.pathname,
  ).length;
  if (count === 0) {
    return false;
  }

  // The progress row already says why nothing happens. A toast is left for when
  // the uploading field is not on screen (another wizard step).
  const progressBar = document.querySelector('[data-upload-progress]');
  if (progressBar) {
    progressBar.scrollIntoView({ block: 'center', behavior: 'smooth' });
  } else {
    // The id keeps repeated clicks from stacking toasts.
    toast.info(`Đang tải ${count} file. Đợi tải xong hoặc huỷ file đang tải.`, {
      id: 'pending-uploads',
    });
  }
  return true;
}

// Capture phase on the window runs before React's own listeners, so no form
// needs its own check: a submit during an upload would save without the file.
if (typeof window !== 'undefined') {
  window.addEventListener(
    'submit',
    (event) => {
      if (hasPendingUploads()) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true,
  );
}
