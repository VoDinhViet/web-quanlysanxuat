import type { ReactNode } from 'react';
import { useCallback } from 'react';

type InlineEditorProps = {
  onCancel: () => void;
  children: ReactNode;
};

export function InlineEditor({ onCancel, children }: InlineEditorProps) {
  const selectInput = useCallback((node: HTMLDivElement | null) => {
    node?.querySelector('input')?.select();
  }, []);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: keys bubble from the input inside
    <div
      ref={selectInput}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          (event.target as HTMLInputElement).blur();
          return;
        }
        if (event.key === 'Escape') onCancel();
      }}
    >
      {children}
    </div>
  );
}
