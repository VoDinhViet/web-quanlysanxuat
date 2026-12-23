import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebounceValue } from 'usehooks-ts';

import { userOptionsQueryOptions } from '@/features/users/api/options';

export function useGetUserOptions() {
  const [q, setQ] = useDebounceValue('', 300);

  const {
    data: users = [],
    isFetching,
    error,
  } = useQuery({
    ...userOptionsQueryOptions(q),
    placeholderData: keepPreviousData,
  });

  const options = users.map((user) => ({
    value: user.id,
    label: user.fullName,
  }));

  const emptyMessage = error?.message ?? 'Không tìm thấy nhân viên';

  return {
    users,
    options,
    isFetching,
    error,
    emptyMessage,
    onSearchChange: setQ,
  };
}
