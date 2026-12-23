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
const pathBySignal = new Map<AbortSignal, string>();

type UploadFileOptions = {
  type: UploadType;
  onProgress: (percent: number) => void;
  signal: AbortSignal;
};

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

export async function uploadFile(
  file: File,
  { type, onProgress, signal }: UploadFileOptions,
): Promise<FileResource> {
  if (file.type === 'image/heic' || file.type === 'image/heif') {
    throw new Error('Ảnh HEIC chưa được hỗ trợ. Vui lòng dùng JPG hoặc PNG.');
  }

  pathBySignal.set(signal, window.location.pathname);
  return uploadQueue(async () => {
    signal.throwIfAborted();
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

export function hasPendingUploads(): boolean {
  const count = [...pathBySignal].filter(
    ([signal, path]) => !signal.aborted && path === window.location.pathname,
  ).length;
  if (count === 0) {
    return false;
  }

  const progressBar = document.querySelector('[data-upload-progress]');
  if (progressBar) {
    progressBar.scrollIntoView({ block: 'center', behavior: 'smooth' });
  } else {
    toast.info(`Đang tải ${count} file. Đợi tải xong hoặc huỷ file đang tải.`, {
      id: 'pending-uploads',
    });
  }
  return true;
}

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
