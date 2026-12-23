import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';

import { logout } from '@/features/auth/api/server-functions/logout.api';

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const logoutFn = useServerFn(logout);

  return useMutation({
    mutationFn: () => logoutFn(),
    onSettled: async () => {
      queryClient.clear();
      await router.invalidate();
      await router.navigate({ to: '/login' });
    },
  });
}
