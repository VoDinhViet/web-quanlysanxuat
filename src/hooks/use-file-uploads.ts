import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useEventCallback } from 'usehooks-ts';
import type { FileResource, UploadType } from '@/lib/types/file.type';
import { uploadFile } from '@/lib/upload-file';

export type FileUpload = {
  id: string;
  file: File;
  controller: AbortController;
  progress: number;
  // Set once the upload failed; the row then stays until retried or removed.
  error: string | null;
};

interface UseFileUploadsResult {
  uploads: FileUpload[];
  isUploading: boolean;
  upload: (files: File[]) => void;
  retry: (upload: FileUpload) => void;
  cancel: (upload: FileUpload) => void;
}

/**
 * The files one field is uploading. `onUploaded` receives the files of one
 * `upload` call together, once all of them have settled.
 *
 * An upload keeps running when the field unmounts (another wizard step), so only
 * `cancel` stops it; a failure after the unmount is toasted instead.
 */
export function useFileUploads(
  type: UploadType,
  onUploaded: (files: FileResource[]) => void,
): UseFileUploadsResult {
  const [uploads, setUploads] = useState<FileUpload[]>([]);
  // The callback of the latest render: the value it appends to may have changed
  // while the files were uploading.
  const deliver = useEventCallback(onUploaded);
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const patch = (uploadId: string, change: Partial<FileUpload>) =>
    setUploads((current) =>
      current.map((item) =>
        item.id === uploadId ? { ...item, ...change } : item,
      ),
    );

  const remove = (uploadIds: string[]) =>
    setUploads((current) =>
      current.filter((item) => !uploadIds.includes(item.id)),
    );

  const run = async (items: FileUpload[]) => {
    const results = await Promise.all(
      items.map(async ({ id, file, controller }) => {
        try {
          return await uploadFile(file, {
            type,
            signal: controller.signal,
            onProgress: (progress) => patch(id, { progress }),
          });
        } catch (error) {
          const { message } = error as Error;
          patch(id, { error: message });
          // The row shows the error; a toast only when the row is gone.
          if (!isMountedRef.current && !controller.signal.aborted) {
            toast.error(`${file.name}: ${message}`);
          }
          return null;
        }
      }),
    );

    const succeeded = items.flatMap((item, index) => {
      const uploaded = results[index];
      return uploaded && !item.controller.signal.aborted
        ? [{ uploadId: item.id, uploaded }]
        : [];
    });
    if (succeeded.length > 0) {
      deliver(succeeded.map((entry) => entry.uploaded));
      remove(succeeded.map((entry) => entry.uploadId));
    }
  };

  return {
    uploads,
    isUploading: uploads.some((item) => item.error === null),
    upload: (files) => {
      const items = files.map((file) => ({
        id: crypto.randomUUID(),
        file,
        controller: new AbortController(),
        progress: 0,
        error: null,
      }));
      // A new pick replaces the earlier failures.
      setUploads((current) => [
        ...current.filter((item) => item.error === null),
        ...items,
      ]);
      void run(items);
    },
    retry: (upload) => {
      patch(upload.id, { progress: 0, error: null });
      void run([upload]);
    },
    cancel: (upload) => {
      upload.controller.abort();
      remove([upload.id]);
    },
  };
}
