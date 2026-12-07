"use client";

import { useMemo } from "react";
import Sidebar from "@/components/consumer/Sidebar";
import { AuthSession } from "@/infrastructure/auth/types";
import { Category } from "@/domain/shared/types";
import type { AiConversationContact, ServiceProposalSummary } from "@/domain/messaging/types";
import ConsumerHeader from "./ConsumerHeader";
import CategoryGrid from "./CategoryGrid";
import type { AvailableProvidersByCategory } from "@/application/consumer/count-available-providers";
import DiagnosisHero from "@/components/consumer/diagnosis/DiagnosisHero";
import { t } from "@/infrastructure/i18n/translations";
import { useRouter } from "next/navigation";
import { ProposalCarousel } from "./ProposalCarousel";
import { getServiceProposalsAction } from "@/app/consumidor/mensajes/actions";
import { Button } from "@/components/ui/button";
import { useRealtimeProposalList } from "@/components/messaging/proposals/useRealtimeProposalList";
import { useClock } from "@/hooks/useClock";

const EMPTY_PROPOSALS: ServiceProposalSummary[] = [];

interface ConsumerHomeProps {
  session: AuthSession | null;
  categories?: Category[];
  pendingProposals?: ServiceProposalSummary[];
  acceptedProposals?: ServiceProposalSummary[];
  initialProposalsError?: boolean;
  recentConsultations?: AiConversationContact[];
  availableProviders?: AvailableProvidersByCategory;
}

export default function ConsumerHome({ 
  session, 
  categories = [],
  pendingProposals: initialPendingProposals = EMPTY_PROPOSALS,
  acceptedProposals: initialAcceptedProposals = EMPTY_PROPOSALS,
  initialProposalsError = false,
  recentConsultations,
  availableProviders,
}: ConsumerHomeProps) {
  const router = useRouter();
  const { now } = useClock();
  const initialProposals = useMemo(() => [
    ...initialPendingProposals,
    ...initialAcceptedProposals,
  ], [initialPendingProposals, initialAcceptedProposals]);
  const { items: proposals, refreshError, hasLoaded, retry } = useRealtimeProposalList(
    initialProposals,
    getServiceProposalsAction,
    initialProposalsError
  );

  const pendingProposals = proposals.filter((proposal) => proposal.status === "pending");
  const currentTime = now().getTime();
  const acceptedProposals = proposals
    .filter((proposal) => proposal.status === "accepted" && Date.parse(proposal.scheduledOn) >= currentTime)
    .sort((a, b) => Date.parse(a.scheduledOn) - Date.parse(b.scheduledOn));

  const handleViewConversation = (proposal: ServiceProposalSummary) => {
    router.push(`/consumidor/mensajes?provider_id=${proposal.counterpart.id}`);
  };

  return (
    <div className="min-h-screen bg-brand-neutral/30 flex font-sans text-brand-primary">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ConsumerHeader session={session} />
        <main className="flex-1 p-4 sm:p-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col gap-6">
            <DiagnosisHero className="w-full" recentConsultations={recentConsultations} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-7 space-y-6">
                <CategoryGrid categories={categories} availableProviders={availableProviders} />
              </div>

              <aside 
                aria-label={t.consumerHome.activityPanelLabel} 
                className="lg:col-span-5 flex flex-col gap-8"
              >
                {refreshError && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    data-testid="consumer-home-proposals-refresh-error"
                    className="flex items-center justify-between gap-3 p-3 rounded-md bg-brand-accent-soft border border-brand-accent/40 text-brand-accent-fg text-caption"
                  >
                    <span>{t.notifications.refreshError.message}</span>
                    <Button size="sm" variant="brand" onClick={retry}>
                      {t.notifications.refreshError.retry}
                    </Button>
                  </div>
                )}
                {hasLoaded && <ProposalCarousel
                  config={{
                    title: t.consumerHome.pendingProposalsTitle,
                    titleId: "pending-proposals-title",
                    actionLabel: t.serviceProposals.consumerHome.reviewAndPay,
                    emptyMessage: t.serviceProposals.consumerHome.emptyPending,
                    prevLabel: t.serviceProposals.consumerHome.prevProposal,
                    nextLabel: t.serviceProposals.consumerHome.nextProposal,
                    activeDotClass: "bg-brand-accent",
                  }}
                  proposals={pendingProposals}
                  onViewConversation={handleViewConversation}
                />}

                {hasLoaded && <ProposalCarousel
                  config={{
                    title: t.consumerHome.upcomingServicesTitle,
                    titleId: "accepted-proposals-title",
                    emptyMessage: t.serviceProposals.consumerHome.emptyAccepted,
                    emptyHint: t.consumerHome.upcomingServicesHint,
                    prevLabel: t.serviceProposals.consumerHome.prevService,
                    nextLabel: t.serviceProposals.consumerHome.nextService,
                    activeDotClass: "bg-brand-secondary",
                  }}
                  proposals={acceptedProposals}
                  onViewConversation={handleViewConversation}
                />}
              </aside>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
