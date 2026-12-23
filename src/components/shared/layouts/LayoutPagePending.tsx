import { PagePending } from '@/components/shared/layouts/PagePending';

export function LayoutPagePending() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <div className="min-h-22 w-full bg-card shadow-card" />

      <PagePending />
    </main>
  );
}
