import type { AuthSession } from "@/infrastructure/auth/types";
import Sidebar from "@/components/consumer/Sidebar";
import ConsumerHeader from "@/components/consumer/home/ConsumerHeader";
import { t } from "@/infrastructure/i18n/translations";

interface ProviderProfileSkeletonProps {
  session: AuthSession | null;
}

export default function ProviderProfileSkeleton({ session }: ProviderProfileSkeletonProps) {
  return (
    <div
      data-testid="provider-profile-skeleton"
      aria-busy="true"
      aria-live="polite"
      className="min-h-screen bg-brand-neutral/30 flex font-sans text-brand-primary"
    >
      <div className="hidden md:block">
        <Sidebar />
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        <ConsumerHeader session={session} />

        <main className="flex-1 p-4 sm:p-8 lg:p-10">
          <div className="mx-auto w-full max-w-4xl">
            <div className="mb-6 h-6 w-32 rounded bg-brand-neutral-strong animate-pulse" />

            <section className="rounded-lg border border-border bg-white p-6 sm:p-10 animate-pulse">
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                <div className="h-24 w-24 rounded-full bg-brand-neutral-strong" />
                <div className="flex-1 space-y-3 text-center sm:text-left">
                  <div className="h-4 w-28 rounded bg-brand-neutral-strong mx-auto sm:mx-0" />
                  <div className="h-7 w-48 rounded bg-brand-neutral-strong mx-auto sm:mx-0" />
                  <div className="h-4 w-36 rounded bg-brand-neutral-strong mx-auto sm:mx-0" />
                </div>
              </div>
              <span className="sr-only">{t.consumerSearch.profile.loading}</span>
            </section>
            <section className="mt-6 rounded-lg border border-border bg-white p-6 sm:p-8 animate-pulse">
              <div className="h-5 w-32 rounded bg-brand-neutral-strong" />
              <div className="mt-5 h-8 w-48 rounded bg-brand-neutral-strong" />
            </section>
            <section className="mt-6 rounded-lg border border-border bg-white p-6 sm:p-8 animate-pulse">
              <div className="h-5 w-48 rounded bg-brand-neutral-strong" />
              <div className="mt-5 h-20 rounded-xl bg-brand-neutral-strong" />
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
