import type { AnyFormApi } from '@tanstack/react-form';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useStore } from 'zustand';
import { persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import type { HoldDraftFilesResult } from '@/lib/draft-files';
import {
  collectDraftFileIds,
  holdDraftFiles,
  releaseDraftFiles,
  removeDraftFiles,
} from '@/lib/draft-files';

export const FORM_DRAFT_TTL_DAYS = 30;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const DRAFT_TOAST_ID = 'form-draft-notice';

type DraftStoreState<T> = {
  draft: T | null;
  expiresAt: string | null;
  saveDraft: (value: T, expiresAt: string | null) => void;
  clearDraft: () => void;
};

function createDraftStore<T>(storageKey: string) {
  return createStore<DraftStoreState<T>>()(
    persist(
      (set) => ({
        draft: null,
        expiresAt: null,
        saveDraft: (value: T, expiresAt: string | null) =>
          set({ draft: value, expiresAt }),
        clearDraft: () => set({ draft: null, expiresAt: null }),
      }),
      { name: storageKey, skipHydration: true },
    ),
  );
}

type DraftStore<T> = ReturnType<typeof createDraftStore<T>>;

function newDraftExpiresAt(): string {
  return new Date(Date.now() + FORM_DRAFT_TTL_DAYS * MS_PER_DAY).toISOString();
}

function applyHold<T>(store: DraftStore<T>, held: HoldDraftFilesResult): void {
  const { draft } = store.getState();

  if (held.missingFileIds.length === 0 || !draft) {
    store.setState({ expiresAt: held.expiresAt });
    return;
  }

  store.setState({
    draft: removeDraftFiles(draft, held.missingFileIds),
    expiresAt: held.expiresAt,
  });
  toast.warning(
    `Có ${held.missingFileIds.length} tệp đính kèm không còn trên hệ thống, đã gỡ khỏi bản nháp. Vui lòng tải lên lại.`,
    { id: DRAFT_TOAST_ID },
  );
}

async function validateStoredDraft<T>(store: DraftStore<T>): Promise<void> {
  const { draft, expiresAt, clearDraft } = store.getState();

  if (!draft) {
    return;
  }

  if (expiresAt) {
    if (Date.parse(expiresAt) <= Date.now()) {
      clearDraft();
      toast.info(
        `Bản nháp đã quá ${FORM_DRAFT_TTL_DAYS} ngày nên đã được xoá.`,
        { id: DRAFT_TOAST_ID },
      );
    }
    return;
  }

  const fileIds = collectDraftFileIds(draft);

  if (fileIds.length === 0) {
    store.setState({ expiresAt: newDraftExpiresAt() });
    return;
  }

  try {
    applyHold(store, await holdDraftFiles({ data: { fileIds } }));
  } catch {
    toast.warning(
      'Không kiểm tra được tệp đính kèm của bản nháp. Nếu tạo bị lỗi, hãy gỡ và tải lại tệp.',
      { id: DRAFT_TOAST_ID },
    );
  }
}

async function syncDraftFiles<T>(
  store: DraftStore<T>,
  fileIds: string[],
  previousFileIds: string[],
): Promise<void> {
  const droppedFileIds = previousFileIds.filter(
    (fileId) => !fileIds.includes(fileId),
  );

  if (droppedFileIds.length > 0) {
    void releaseDraftFiles({ data: { fileIds: droppedFileIds } }).catch(
      () => undefined,
    );
  }

  if (fileIds.length === 0) {
    return;
  }

  try {
    applyHold(store, await holdDraftFiles({ data: { fileIds } }));
  } catch {
    toast.warning(
      'Đã lưu nháp trên máy này nhưng chưa giữ được tệp đính kèm. Hãy lưu nháp lại.',
      { id: DRAFT_TOAST_ID },
    );
  }
}

export function useFormDraft<T>(storageKey: string) {
  const [store] = useState(() => createDraftStore<T>(storageKey));
  const [isChecked, setIsChecked] = useState(false);
  const validationRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    let isCancelled = false;

    validationRef.current ??= Promise.resolve(store.persist.rehydrate())
      .then(() => validateStoredDraft(store))
      .catch(() => undefined);
    const validation = validationRef.current;

    void validation.then(() => {
      if (!isCancelled) {
        setIsChecked(true);
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [store]);

  const storedDraft = useStore(store, (state) => state.draft);
  const draft = isChecked ? storedDraft : null;

  const saveDraft = useCallback(
    (value: T) => {
      const previousFileIds = collectDraftFileIds(store.getState().draft);
      const fileIds = collectDraftFileIds(value);

      store
        .getState()
        .saveDraft(value, fileIds.length > 0 ? null : newDraftExpiresAt());

      if (fileIds.length > 0 || previousFileIds.length > 0) {
        void syncDraftFiles(store, fileIds, previousFileIds);
      }
    },
    [store],
  );

  const clearDraft = useCallback(() => {
    const fileIds = collectDraftFileIds(store.getState().draft);

    store.getState().clearDraft();

    if (fileIds.length > 0) {
      void releaseDraftFiles({ data: { fileIds } }).catch(() => undefined);
    }
  }, [store]);

  return { draft, saveDraft, clearDraft };
}

export function restoreFormDraft<T extends object>(
  form: AnyFormApi,
  values: T,
): void {
  for (const [key, value] of Object.entries(values)) {
    form.setFieldValue(key, value);
  }
}
