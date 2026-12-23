import { createFileRoute } from '@tanstack/react-router';

import { CreateOutboundOrderPage } from '@/features/outbound-orders/pages/CreateOutboundOrderPage';

export const Route = createFileRoute(
  '/(authed)/manage_/outbound-orders_/create',
)({
  component: CreateOutboundOrderPage,
});
