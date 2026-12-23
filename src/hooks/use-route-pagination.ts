import { useNavigate } from '@tanstack/react-router';
import type { PageSize } from '@/components/shared/composites/Pagination';

export function useRoutePagination() {
  const navigate = useNavigate();

  return {
    onPageChange: (page: number) => {
      void navigate({ to: '.', search: (prev) => ({ ...prev, page }) });
    },
    onPageSizeChange: (pageSize: PageSize) => {
      void navigate({
        to: '.',
        search: (prev) => ({ ...prev, limit: pageSize, page: 1 }),
      });
    },
  };
}
