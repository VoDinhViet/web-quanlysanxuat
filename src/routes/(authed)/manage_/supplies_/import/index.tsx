import { createFileRoute } from '@tanstack/react-router';

import { ImportSuppliesPage } from '@/features/supplies/pages/ImportSuppliesPage';

export const Route = createFileRoute('/(authed)/manage_/supplies_/import/')({
  component: ImportSuppliesPage,
});
