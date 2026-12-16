import { API_BASE_URL } from '@/lib/constants';

export type ImageFile = {
  url: string;
  // Missing on images uploaded before thumbnails.
  thumbnailUrl?: string | null;
};

/**
 * The backend mints `FileResDto.url` host-relative (e.g. `/2026/07/20/<uuid>.png`, served
 * statically by `ServeStaticModule`), but the app and the API are different origins in
 * development (:3000 vs VITE_API_URL). A bare `src` would resolve against the app origin and
 * 404, so every `<img src>` / `<a href>` pointing at an uploaded file goes through here.
 *
 * A no-op when API_BASE_URL is "" — i.e. when the two are same-origin.
 */
export function resolveFileUrl(url: string): string {
  return `${API_BASE_URL}${url}`;
}

/** For lists and preview boxes; a click or a link still opens the original `url`. */
export function resolveThumbnailUrl({ url, thumbnailUrl }: ImageFile): string {
  return resolveFileUrl(thumbnailUrl ?? url);
}
