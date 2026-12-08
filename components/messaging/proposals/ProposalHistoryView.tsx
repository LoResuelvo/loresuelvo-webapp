"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ServiceProposalSummary } from "@/domain/messaging/types";
import type { JobTab } from "@/domain/work-order/job-stage";
import ServiceProposalDetailModal from "@/components/messaging/proposals/ServiceProposalDetailModal";
import { WorkOrderDetailModal, type WorkOrderCardStep } from "@/components/work-orders/WorkOrderDetailModal";
import WorkOrderCalendarConnection from "@/components/work-orders/WorkOrderCalendarConnection";
import { requiresCalendarReauthorization, useWorkOrderCalendarConnection, type WorkOrderCalendarConnectionState } from "@/components/work-orders/useWorkOrderCalendarConnection";
import { useCalendarAuthorization } from "@/components/profile/useCalendarAuthorization";
import { getServiceProposalsAction } from "@/app/prestador/mensajes/actions";
import { Button } from "@/components/ui/button";
import { useRealtimeProposalList } from "@/components/messaging/proposals/useRealtimeProposalList";
import { useClock } from "@/hooks/useClock";
import { t } from "@/infrastructure/i18n/translations";
import { ROUTES } from "@/lib/routes";
import { matchesProposalSearch } from "@/lib/proposals/proposal-utils";
import { buildJobBoard, type JobSectionKey } from "@/lib/proposals/job-board";
import { JobRow, type JobAction } from "./JobRow";
import { JobTabs } from "./JobTabs";
import { ProposalSearchField } from "./ProposalSearchField";
import { useJobProgress } from "./useJobProgress";
import type { JobProgressSnapshot } from "./load-job-progress";

interface ProposalHistoryViewProps {
  proposals: ServiceProposalSummary[];
  isProvider: boolean;
  initialTab?: JobTab;
  initialProgress?: Promise<JobProgressSnapshot>;
  initialCalendarConnection?: Promise<WorkOrderCalendarConnectionState>;
}

type OpenJob = { proposal: ServiceProposalSummary; workOrderId: number; step: WorkOrderCardStep };

const HISTORY_MONTHS_STEP = 3;

const monthTitle = new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric" });

function sectionTitle(key: JobSectionKey, isProvider: boolean): string {
  const groups = t.serviceProposals.jobs.groups;
  switch (key.kind) {
    case "agenda":
      return groups[key.group];
    case "closing":
      return groups[key.stage](isProvider);
    case "proposals":
      return groups.proposals(isProvider);
    case "month": {
      const title = monthTitle.format(new Date(key.year, key.month, 1));
      return title.charAt(0).toUpperCase() + title.slice(1);
    }
  }
}

/** Default tab: where something waits on this person, otherwise the agenda. */
function initialTab(pendingActions: Record<JobTab, number>): JobTab {
  if (pendingActions.to_close > 0) return "to_close";
  if (pendingActions.proposals > 0) return "proposals";
  return "agenda";
}

export function ProposalHistoryView({
  proposals: initialProposals,
  isProvider,
  initialTab: requestedTab,
  initialProgress,
  initialCalendarConnection,
}: ProposalHistoryViewProps) {
  const { items: proposals, refreshError, retry } = useRealtimeProposalList(
    initialProposals,
    getServiceProposalsAction
  );
  const { progressFor, reload: reloadProgress, isLoaded: isProgressLoaded } = useJobProgress(proposals, initialProgress);
  const { now } = useClock();
  const [selectedTab, setSelectedTab] = useState<JobTab | null>(requestedTab ?? null);
  const [searchQuery, setSearchQuery] = useState("");
  const [historyMonths, setHistoryMonths] = useState(HISTORY_MONTHS_STEP);
  const [focusSectionId, setFocusSectionId] = useState<string | null>(null);
  const [selectedProposalId, setSelectedProposalId] = useState<number | null>(null);
  const [openJob, setOpenJob] = useState<OpenJob | null>(null);
  const router = useRouter();
  const calendarConnection = useWorkOrderCalendarConnection(initialCalendarConnection);
  const calendarAuthorization = useCalendarAuthorization();

  const entries = proposals
    .filter((proposal) => matchesProposalSearch(proposal, searchQuery))
    .map((proposal) => {
      const progress = proposal.status === "accepted" ? progressFor(proposal.id) : null;
      return { proposal, stage: progress?.stage ?? null, hasOpenClaim: progress?.hasOpenClaim ?? false };
    });
  const board = buildJobBoard(entries, isProvider, now());
  const activeTab = selectedTab ?? (isProgressLoaded ? initialTab(board.pendingActionsByTab) : null);
  const query = searchQuery.trim();
  const allSections = activeTab ? board.sectionsByTab[activeTab] : [];
  const limitsHistory = activeTab === "history" && !query;
  const sections = limitsHistory ? allSections.slice(0, historyMonths) : allSections;
  const hasEarlierMonths = sections.length < allSections.length;
  const selectedProposal = proposals.find((proposal) => proposal.id === selectedProposalId) ?? null;

  useEffect(() => {
    if (!focusSectionId) return;
    document.getElementById(focusSectionId)?.focus();
    setFocusSectionId(null);
  }, [focusSectionId]);

  const selectTab = (tab: JobTab) => {
    setSelectedTab(tab);
    setHistoryMonths(HISTORY_MONTHS_STEP);
  };

  const search = (value: string) => {
    setSearchQuery(value);
    setHistoryMonths(HISTORY_MONTHS_STEP);
  };

  const showEarlierMonths = () => {
    setFocusSectionId(allSections[sections.length]?.id ?? null);
    setHistoryMonths((months) => months + HISTORY_MONTHS_STEP);
  };
  const emptyMessage =
    proposals.length === 0
      ? t.serviceProposals.emptyState
      : query
        ? t.serviceProposals.jobs.noResults(query)
        : activeTab === null
          ? t.serviceProposals.jobs.loading
          : activeTab === "proposals"
            ? t.serviceProposals.jobs.emptyTab.proposals(isProvider)
            : t.serviceProposals.jobs.emptyTab[activeTab];

  const openConversation = (proposal: ServiceProposalSummary) => {
    const counterpartId = proposal.counterpart.id;
    setSelectedProposalId(null);
    setOpenJob(null);
    router.push(
      isProvider
        ? `${ROUTES.provider.messages}?consumer_id=${counterpartId}`
        : `${ROUTES.consumer.messages}?provider_id=${counterpartId}`
    );
  };

  const openDetail = (proposal: ServiceProposalSummary) => {
    const workOrder = proposal.status === "accepted" ? progressFor(proposal.id).workOrder : null;
    if (workOrder) setOpenJob({ proposal, workOrderId: workOrder.id, step: "detail" });
    else setSelectedProposalId(proposal.id);
  };

  const runAction = (action: JobAction, proposal: ServiceProposalSummary) => {
    if (action === "pay_deposit") {
      setSelectedProposalId(proposal.id);
      return;
    }
    const workOrder = progressFor(proposal.id).workOrder;
    if (!workOrder) return;
    setOpenJob({
      proposal,
      workOrderId: workOrder.id,
      step: action === "report_completion" ? "report_completion" : "detail",
    });
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-brand-primary">
            {isProvider ? t.sidebar.jobs : t.sidebar.services}
          </h1>
          <p className="text-base text-muted-foreground">{t.serviceProposals.jobs.subtitle(isProvider)}</p>
        </div>
        <ProposalSearchField value={searchQuery} onChange={search} isProvider={isProvider} />
      </header>

      {requiresCalendarReauthorization(calendarConnection) && (
        <WorkOrderCalendarConnection
          connection={calendarConnection}
          authorization={calendarAuthorization}
          showError={!selectedProposal && !openJob}
        />
      )}

      {refreshError && (
        <div
          role="alert"
          aria-live="assertive"
          data-testid="proposal-refresh-error"
          className="flex items-center justify-between p-4 rounded-xl bg-brand-accent-soft border border-brand-accent/40 text-brand-accent-fg text-body"
        >
          <span>{t.notifications.refreshError.message}</span>
          <Button size="sm" variant="brand" onClick={retry} className="h-9 px-3 text-small font-semibold">
            {t.notifications.refreshError.retry}
          </Button>
        </div>
      )}

      <JobTabs activeTab={activeTab} pendingActions={board.pendingActionsByTab} onSelect={selectTab} />

      <div role="tabpanel" data-testid="proposals-list" className="flex flex-col gap-7">
        {sections.length === 0 ? (
          <p
            role={activeTab === null ? "status" : undefined}
            className="rounded-xl border border-dashed border-brand-line py-12 text-center text-body text-muted-foreground"
          >
            {emptyMessage}
          </p>
        ) : (
          sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id} className="flex flex-col gap-2.5">
              <h2 id={section.id} tabIndex={-1} className="flex items-baseline gap-2 outline-none text-body font-semibold text-brand-primary">
                {sectionTitle(section.key, isProvider)}
                <span className="text-small font-normal text-muted-foreground">{section.entries.length}</span>
              </h2>
              <div role="list" className="flex flex-col gap-2">
                {section.entries.map((entry) => (
                  <div key={entry.proposal.id} role="listitem">
                    <JobRow
                      entry={entry}
                      isProvider={isProvider}
                      onOpenDetail={() => openDetail(entry.proposal)}
                      onAction={(action) => runAction(action, entry.proposal)}
                    />
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
        {hasEarlierMonths && (
          <Button
            type="button"
            variant="outline"
            data-testid="show-earlier-months"
            onClick={showEarlierMonths}
            className="self-center"
          >
            {t.serviceProposals.jobs.showEarlierMonths}
          </Button>
        )}
      </div>

      {selectedProposal && (
        <ServiceProposalDetailModal
          proposal={selectedProposal}
          calendarConnection={calendarConnection}
          calendarAuthorization={calendarAuthorization}
          onClose={() => setSelectedProposalId(null)}
          onViewConversation={() => openConversation(selectedProposal)}
        />
      )}

      {openJob && (
        <WorkOrderDetailModal
          open={true}
          onClose={() => setOpenJob(null)}
          workOrderId={openJob.workOrderId}
          initialStep={openJob.step}
          conversationId={openJob.proposal.conversationId}
          initialAmountCents={openJob.proposal.amountCents}
          initialScheduledOn={openJob.proposal.scheduledOn}
          initialDescription={openJob.proposal.description}
          initialEstimatedDurationMinutes={openJob.proposal.estimatedDurationMinutes}
          isConsumer={!isProvider}
          counterpartName={openJob.proposal.counterpart.name}
          calendarConnection={calendarConnection}
          calendarAuthorization={calendarAuthorization}
          onViewConversation={() => openConversation(openJob.proposal)}
          onCompletionReported={() => {
            reloadProgress().catch(() => undefined);
          }}
        />
      )}
    </div>
  );
}
