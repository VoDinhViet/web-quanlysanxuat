export const defaultAuthedRedirect = '/manage';

export function resolveInternalRedirect(target: string | undefined) {
  if (!target?.startsWith('/')) {
    return defaultAuthedRedirect;
  }

  if (target.startsWith('//') || target.startsWith('/\\')) {
    return defaultAuthedRedirect;
  }

  const pathname = target.split(/[?#]/, 1)[0] ?? target;
  if (pathname === '/login' || pathname.startsWith('/login/')) {
    return defaultAuthedRedirect;
  }

  return target;
}
