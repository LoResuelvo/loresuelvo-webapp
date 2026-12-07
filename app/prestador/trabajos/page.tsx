import { getAuthService } from "@/infrastructure/auth";
import { getServiceProposalsAction } from "@/app/prestador/mensajes/actions";
import ProviderHeader from "@/components/provider/home/layout/ProviderHeader";
import ProviderSidebar from "@/components/provider/home/layout/ProviderSidebar";
import { ProposalHistoryView } from "@/components/messaging/proposals/ProposalHistoryView";
import { ServiceProposalSummary } from "@/domain/messaging/types";
import { JOB_TABS, type JobTab } from "@/domain/work-order/job-stage";

import { logger } from "@/infrastructure/logging/logger";

function requestedTab(tab: string | string[] | undefined): JobTab | undefined {
  return JOB_TABS.find((candidate) => candidate === tab);
}

export default async function ProviderJobsPage({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  const { tab } = await searchParams;
  const session = await getAuthService().getSession();
  
  let proposals: ServiceProposalSummary[] = [];
  try {
    proposals = await getServiceProposalsAction();
  } catch (error) {
    logger.debug("Failed to fetch proposals", { error });
  }

  return (
    <div className="min-h-screen bg-brand-neutral/30 flex font-sans text-brand-primary">
      <ProviderSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ProviderHeader session={session} />
        <main className="flex-1 p-8 lg:p-10">
          <ProposalHistoryView proposals={proposals} isProvider={true} initialTab={requestedTab(tab)} />
        </main>
      </div>
    </div>
  );
}
