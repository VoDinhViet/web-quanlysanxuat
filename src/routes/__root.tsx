import { SolarProvider } from '@solar-icons/react';
import { TanStackDevtools } from '@tanstack/react-devtools';
import type { QueryClient } from '@tanstack/react-query';
import {
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { I18nProvider } from 'react-aria-components';

import { ThemeProvider } from '@/components/shared/layouts/ThemeProvider';
import { Toaster } from '@/components/ui/sonner';
// Side-effect import (not `?url`) so Start attaches the CSS to the route
// manifest and inlines it into the SSR <head> — no separate blocking
// stylesheet request, which is what caused the flash of unstyled content.
import appCss from '../styles.css?url';

// import "../styles.css"

type RouterContext = {
  queryClient: QueryClient;
};

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Web QLSX - Cơ khí Tiến Huy',
      },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider>
          {/* Đặt tên locale "vi-VN" cho mọi component React Aria (Calendar, DatePicker's chọn
              ngày, Select, ...) — mất khi migrate từ Radix sang RAC (xem comment ở
              DatePicker.tsx), gắn lại 1 lần ở gốc app thay vì từng chỗ dùng Calendar riêng lẻ. */}
          <I18nProvider locale="vi-VN">
            <SolarProvider value={{ weight: 'Bold' }}>{children}</SolarProvider>
          </I18nProvider>
          <Toaster richColors />
        </ThemeProvider>
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  );
}
