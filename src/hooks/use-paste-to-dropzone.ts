import type { RefObject } from 'react';
import { useEffect, useState, useSyncExternalStore } from 'react';

type PasteSlot = {
  rootRef: RefObject<HTMLElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  acceptsFile?: (file: File) => boolean;
};

type UsePasteToDropzoneOptions = PasteSlot & {
  disabled?: boolean;
};

type UsePasteToDropzoneResult = {
  isPasteTarget: boolean;
};

const DIALOG_SELECTOR = '[role="dialog"],[role="alertdialog"]';
const TEXT_FIELD_SELECTOR =
  'input:not([type="file"]),textarea,[contenteditable="true"]';

const slots = new Set<PasteSlot>();
const storeListeners = new Set<() => void>();
let lastActive: PasteSlot | null = null;

function emit() {
  for (const listener of storeListeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}

function dialogOf(element: Element | null) {
  return element?.closest(DIALOG_SELECTOR) ?? null;
}

function candidatesInScope(): PasteSlot[] {
  const openDialogs = Array.from(document.querySelectorAll(DIALOG_SELECTOR));
  const scope = dialogOf(document.activeElement) ?? openDialogs.at(-1) ?? null;

  return [...slots].filter((slot) => dialogOf(slot.rootRef.current) === scope);
}

function pickTarget(candidates: PasteSlot[]): PasteSlot | undefined {
  return lastActive !== null && candidates.includes(lastActive)
    ? lastActive
    : candidates[0];
}

function isImageFile(file: File) {
  return file.type.startsWith('image/');
}

function handlePaste(event: ClipboardEvent) {
  const target = pickTarget(candidatesInScope());
  const acceptsFile = target?.acceptsFile ?? isImageFile;
  const files = Array.from(event.clipboardData?.files ?? []).filter(
    acceptsFile,
  );
  if (files.length === 0) return;

  const isInTextField =
    document.activeElement?.matches(TEXT_FIELD_SELECTOR) === true;
  if (isInTextField && event.clipboardData?.types.includes('text/plain'))
    return;

  const input = target?.inputRef.current;
  if (!input) return;

  event.preventDefault();
  const transfer = new DataTransfer();
  for (const file of files) {
    transfer.items.add(file);
  }
  input.files = transfer.files;
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function register(slot: PasteSlot) {
  if (slots.size === 0) document.addEventListener('paste', handlePaste);
  slots.add(slot);
  emit();

  return () => {
    slots.delete(slot);
    if (lastActive === slot) lastActive = null;
    if (slots.size === 0) document.removeEventListener('paste', handlePaste);
    emit();
  };
}

function isTarget(slot: PasteSlot) {
  if (!slots.has(slot)) return false;
  const candidates = candidatesInScope();

  return candidates.length > 1 && pickTarget(candidates) === slot;
}

export function usePasteToDropzone({
  rootRef,
  inputRef,
  acceptsFile,
  disabled = false,
}: UsePasteToDropzoneOptions): UsePasteToDropzoneResult {
  const [slot] = useState<PasteSlot>(() => ({
    rootRef,
    inputRef,
    acceptsFile,
  }));

  useEffect(() => {
    if (disabled) return;

    const unregister = register(slot);
    const root = rootRef.current;
    const activate = () => {
      lastActive = slot;
      emit();
    };
    root?.addEventListener('pointerenter', activate);
    root?.addEventListener('focusin', activate);

    return () => {
      root?.removeEventListener('pointerenter', activate);
      root?.removeEventListener('focusin', activate);
      unregister();
    };
  }, [disabled, slot, rootRef]);

  const isPasteTarget = useSyncExternalStore(
    subscribe,
    () => isTarget(slot),
    () => false,
  );

  return { isPasteTarget };
}
