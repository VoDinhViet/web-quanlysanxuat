import { createIsomorphicFn } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';

export const getSidebarDefaultOpen = createIsomorphicFn()
  .server(() => getCookie('sidebar_state') !== 'false')
  .client(() => {
    const cookie = document.cookie
      .split('; ')
      .find((entry) => entry.startsWith('sidebar_state='));
    return cookie?.split('=')[1] !== 'false';
  });
