import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR =
  'input:not([type=hidden]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [role=combobox]:not([aria-disabled=true])';

export function useAutoFocusFirstField<
  T extends HTMLElement,
>(): RefObject<T | null> {
  const containerRef = useRef<T>(null);

  useEffect(() => {
    containerRef.current
      ?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
      ?.focus();
  }, []);

  return containerRef;
}
