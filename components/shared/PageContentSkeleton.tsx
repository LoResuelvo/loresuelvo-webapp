import { t } from "@/infrastructure/i18n/translations";

export default function PageContentSkeleton() {
  return (
    <main
      data-testid="page-content-skeleton"
      aria-busy="true"
      aria-live="polite"
      className="flex-1 p-4 sm:p-8 lg:p-10"
    >
      <div className="mx-auto w-full max-w-6xl animate-pulse">
        <div className="h-8 w-56 rounded bg-brand-neutral-strong" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-brand-neutral-strong" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)]">
          <section className="space-y-4 rounded-lg border border-border bg-white p-6">
            <div className="h-5 w-40 rounded bg-brand-neutral-strong" />
            <div className="h-14 rounded bg-brand-neutral-strong" />
            <div className="h-14 rounded bg-brand-neutral-strong" />
            <div className="h-14 rounded bg-brand-neutral-strong" />
          </section>
          <section className="space-y-4 rounded-lg border border-border bg-white p-6">
            <div className="h-5 w-32 rounded bg-brand-neutral-strong" />
            <div className="h-28 rounded bg-brand-neutral-strong" />
          </section>
        </div>
      </div>
      <span className="sr-only">{t.header.pageLoading}</span>
    </main>
  );
}
