import { queryOptions } from '@tanstack/react-query';

import { getCountries } from '@/features/countries/api/server-functions/get-countries.api';

export const countryOptionsQueryOptions = () =>
  queryOptions({
    queryKey: ['countries', 'options'],
    queryFn: () => getCountries(),
    staleTime: 5 * 60_000,
  });
