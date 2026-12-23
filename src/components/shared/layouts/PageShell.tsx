import type { ReactNode } from 'react';

import type { PageTitleBreadcrumb } from '@/components/shared/layouts/PageTitleBar';
import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

type PageShellProps = {
  title: string;
  breadcrumbs: PageTitleBreadcrumb[];
  children: ReactNode;
};

export function PageShell({ title, breadcrumbs, children }: PageShellProps) {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title={title}
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          ...breadcrumbs,
        ]}
      />

      {children}
    </main>
  );
}
