import { z } from 'zod';

type AskEnv = {
  baseUrl: string;
  appId: string;
  appKey: string | undefined;
};

const appIdSchema = z.uuid();

function resolveBaseUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) {
    return null;
  }

  try {
    const url = new URL(rawUrl);
    const isSecure =
      url.protocol === 'https:' ||
      (url.protocol === 'http:' && process.env.NODE_ENV === 'development');

    if (!isSecure || url.username || url.password) {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
}

export function readAskEnv(): AskEnv | null {
  const baseUrl = resolveBaseUrl(process.env.AI_PLATFORM_URL);
  const appId = appIdSchema.safeParse(process.env.AI_PLATFORM_EMBED_APP_ID);

  if (!baseUrl || !appId.success) {
    return null;
  }

  return {
    baseUrl,
    appId: appId.data,
    appKey: process.env.AI_PLATFORM_EMBED_APP_KEY || undefined,
  };
}
