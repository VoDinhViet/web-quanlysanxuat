import { API_BASE_URL } from '@/lib/constants';

export type ImageFile = {
  url: string;
  thumbnailUrl?: string | null;
};

export function resolveFileUrl(url: string): string {
  return `${API_BASE_URL}${url}`;
}

export function resolveThumbnailUrl({ url, thumbnailUrl }: ImageFile): string {
  return resolveFileUrl(thumbnailUrl ?? url);
}
