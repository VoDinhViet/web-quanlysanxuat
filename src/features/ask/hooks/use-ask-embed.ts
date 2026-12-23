import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { askConfigQueryOptions } from '@/features/ask/api/options';
import { createAskSession } from '@/features/ask/api/server-functions/create-ask-session.api';
import type { AskConfig, AskSession } from '@/lib/types/ask.type';

type AiPlatformEmbedOptions = {
  appId: string;
  getToken: () => Promise<AskSession>;
  label?: string;
  offsetRight?: number;
  offsetBottom?: number;
};

declare global {
  interface Window {
    AiPlatformEmbed?: {
      init: (options: AiPlatformEmbedOptions) => void;
      destroy?: () => void;
    };
  }
}

const askLabel = 'Hỏi dữ liệu (Ask)';
const askOffsetRight = import.meta.env.DEV ? 8 : undefined;
const askOffsetBottom = import.meta.env.DEV ? 72 : undefined;
const embedScriptSelector = 'script[data-ask-embed]';

type EmbedScriptLoad = {
  scriptUrl: string;
  promise: Promise<void>;
};

let embedScriptLoad: EmbedScriptLoad | null = null;

function loadEmbedScript(scriptUrl: string): Promise<void> {
  if (embedScriptLoad?.scriptUrl === scriptUrl) {
    return embedScriptLoad.promise;
  }

  const existing =
    document.querySelector<HTMLScriptElement>(embedScriptSelector);

  if (existing?.getAttribute('src') === scriptUrl && window.AiPlatformEmbed) {
    return Promise.resolve();
  }

  existing?.remove();

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');

    script.src = scriptUrl;
    script.async = true;
    script.dataset.askEmbed = '';
    script.addEventListener('load', () => resolve());
    script.addEventListener('error', () => {
      script.remove();

      if (embedScriptLoad?.promise === promise) {
        embedScriptLoad = null;
      }

      reject(new Error('Failed to load the Ask embed script'));
    });
    document.head.appendChild(script);
  });

  embedScriptLoad = { scriptUrl, promise };

  return promise;
}

export function useAskEmbed() {
  const { data: askConfig } = useQuery(askConfigQueryOptions());

  useEffect(() => {
    if (!askConfig) {
      return;
    }

    let isCancelled = false;
    let isMounted = false;

    async function mountAsk(config: AskConfig) {
      try {
        await loadEmbedScript(config.scriptUrl);

        if (isCancelled) {
          return;
        }

        if (!window.AiPlatformEmbed) {
          return;
        }

        isMounted = true;
        window.AiPlatformEmbed.init({
          appId: config.appId,
          getToken: () => createAskSession(),
          label: askLabel,
          offsetRight: askOffsetRight,
          offsetBottom: askOffsetBottom,
        });
      } catch {}
    }

    void mountAsk(askConfig);

    return () => {
      isCancelled = true;

      if (isMounted) {
        window.AiPlatformEmbed?.destroy?.();
      }
    };
  }, [askConfig]);
}
