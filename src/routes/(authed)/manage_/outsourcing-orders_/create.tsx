import { createFileRoute } from '@tanstack/react-router';

import { CreateOutsourcingOrderPage } from '@/features/outsourcing-orders/pages/CreateOutsourcingOrderPage';
import { createOutsourcingOrderSearchSchema } from '@/features/outsourcing-orders/schemas/create-outsourcing-order-search.schema';

export const Route = createFileRoute(
  '/(authed)/manage_/outsourcing-orders_/create',
)({
  validateSearch: createOutsourcingOrderSearchSchema,
  component: CreateOutsourcingOrderPage,
});
