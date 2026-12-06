import { AuthSession } from "@/infrastructure/auth/types";
import { ProviderWorkRequest } from "@/domain/provider/types";
import { ServiceProposalSummary } from "@/domain/messaging/types";
import type { ProviderPerformanceSummary } from "@/domain/provider/performance-summary";
import type { JobAwaitingPayment } from "@/domain/work-order/awaiting-payment";
import { t } from "@/infrastructure/i18n/translations";
import PerformanceOverview from "./metrics/PerformanceOverview";
import ProviderHeader from "./layout/ProviderHeader";
import ProviderSidebar from "./layout/ProviderSidebar";
import AwaitingPaymentSection from "./awaiting-payment/AwaitingPaymentSection";
import ScheduledJobsSection from "./scheduled-jobs/ScheduledJobsSection";
import WorkRequestsSection from "./work-requests/WorkRequestsSection";

interface ProviderHomeProps {
  session: AuthSession | null;
  categoryName?: string;
  workRequests: ProviderWorkRequest[];
  scheduledJobs: ServiceProposalSummary[];
  awaitingPayment?: JobAwaitingPayment[];
  performance?: ProviderPerformanceSummary;
}

export default function ProviderHome({ session, categoryName, workRequests, scheduledJobs, awaitingPayment = [], performance }: ProviderHomeProps) {
  const firstName = session?.user.firstName?.trim();
  const heading = firstName ? t.providerHome.overview.greeting(firstName) : t.providerHome.overview.title;
  return (
    <div className="min-h-screen bg-muted/70 flex flex-col md:flex-row font-sans text-brand-primary">
      <ProviderSidebar responsive />
      <div className="flex-1 flex flex-col min-w-0">
        <ProviderHeader session={session} categoryName={categoryName} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-primary">{heading}</h1>
            <p className="mt-1.5 max-w-2xl text-body leading-relaxed text-muted-foreground">{t.providerHome.overview.description}</p>
          </div>
          <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
            <div className="flex min-w-0 flex-col gap-6">
              <AwaitingPaymentSection jobs={awaitingPayment} />
              <ScheduledJobsSection jobs={scheduledJobs} />
            </div>
            <div className="flex min-w-0 flex-col gap-6">
              <WorkRequestsSection requests={workRequests} />
              <PerformanceOverview summary={performance} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
