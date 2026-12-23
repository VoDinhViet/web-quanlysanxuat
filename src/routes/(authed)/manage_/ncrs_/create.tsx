import { createFileRoute } from '@tanstack/react-router';

import { NcrCreatePage } from '@/features/ncrs/pages/NcrCreatePage';

export const Route = createFileRoute('/(authed)/manage_/ncrs_/create')({
  component: NcrCreatePage,
});
