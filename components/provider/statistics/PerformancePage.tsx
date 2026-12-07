import type { ReactNode } from "react";
import type { AuthSession } from "@/infrastructure/auth/types";
import ProviderSidebar from "@/components/provider/home/layout/ProviderSidebar";
import ProviderHeader from "@/components/provider/home/layout/ProviderHeader";
import { t } from "@/infrastructure/i18n/translations";
import type { PerformanceJobs } from "@/domain/provider/performance-job";
import { PerformanceNavigation } from "./PerformanceNavigation";
import { PerformanceJobsProvider } from "./PerformanceJobs";

interface PerformancePageProps {
  readonly session: AuthSession | null;
  readonly active: "activity" | "collections" | "reputation" | "conversion";
  readonly children: ReactNode;
  readonly jobs?: PerformanceJobs;
}

export function PerformancePage({ session, active, children, jobs = {} }: PerformancePageProps) {
  return (
    <div className="min-h-screen bg-brand-neutral/30 flex flex-col md:flex-row text-brand-primary">
      <ProviderSidebar responsive />
      <div className="flex-1 flex flex-col min-w-0">
        <ProviderHeader session={session} />
        <main className="min-w-0 w-full max-w-7xl mx-auto space-y-6 p-4 sm:p-6 lg:p-10">
          <header className="space-y-4">
            <h1 className="font-heading text-3xl font-bold tracking-tight">{t.providerActivity.title}</h1>
            <PerformanceNavigation active={active} />
          </header>
          <PerformanceJobsProvider jobs={jobs}>{children}</PerformanceJobsProvider>
        </main>
      </div>
    </div>
  );
}
