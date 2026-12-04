"use client";

import Sidebar from "@/components/consumer/Sidebar";
import ConsumerHeader from "@/components/consumer/home/ConsumerHeader";
import { t } from "@/infrastructure/i18n/translations";
import { AlertCircle } from "lucide-react";

interface ProviderProfileErrorProps {
  error?: Error;
  reset?: () => void;
}

export default function ProviderProfileError({ reset }: ProviderProfileErrorProps) {
  return (
    <div className="min-h-screen bg-brand-neutral/30 flex font-sans text-brand-primary">
      <div className="hidden md:block">
        <Sidebar />
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        <ConsumerHeader session={null} />

        <main className="flex-1 p-4 sm:p-8 lg:p-10">
          <div className="mx-auto w-full max-w-4xl">
            <section
              aria-labelledby="profile-error-title"
              className="rounded-2xl border border-destructive/25 bg-white p-8 text-center shadow-sm sm:p-12"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-badge-danger-bg text-destructive">
                <AlertCircle className="h-7 w-7" aria-hidden="true" />
              </div>
              <h1 id="profile-error-title" className="text-title font-bold text-brand-primary">
                {t.consumerSearch.profile.errorTitle}
              </h1>
              <p className="mt-2 text-body text-muted-foreground">
                {t.consumerSearch.profile.errorDescription}
              </p>
              {reset && (
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center justify-center rounded-xl bg-brand-secondary px-5 py-2.5 text-body font-semibold text-white transition-colors hover:bg-brand-secondary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary cursor-pointer"
                  >
                    {t.consumerSearch.profile.retry}
                  </button>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
