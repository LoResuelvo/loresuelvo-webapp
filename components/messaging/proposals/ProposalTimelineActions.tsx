"use client";

import type { ServiceProposalSummary } from "@/domain/messaging/types";
import { Button } from "@/components/ui/button";
import { t } from "@/infrastructure/i18n/translations";

export interface ProposalTimelineActionsProps {
  proposal: ServiceProposalSummary;
  isProvider: boolean;
  onClick: () => void;
}

function actionLabel(proposal: ServiceProposalSummary, isProvider: boolean): string {
  const copy = t.messaging.serviceProposal;
  if (proposal.status === "accepted") return copy.viewAcceptedCTA;
  if (proposal.status === "rejected") return copy.viewRejectedCTA;
  return isProvider ? copy.viewSentCTA : copy.reviewAndPayCTA;
}

export function ProposalTimelineActions({ proposal, isProvider, onClick }: ProposalTimelineActionsProps) {
  const label = actionLabel(proposal, isProvider);
  const open = (event: React.MouseEvent) => {
    event.stopPropagation();
    onClick();
  };

  if (proposal.status === "rejected") {
    return (
      <button
        type="button"
        onClick={open}
        className="rounded-sm text-small font-semibold text-brand-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        {label}
      </button>
    );
  }

  const asksToPay = proposal.status === "pending" && !isProvider;
  return (
    <Button type="button" variant={asksToPay ? "brand" : "outline"} onClick={open} className="h-10 px-4 text-body font-semibold">
      {label}
    </Button>
  );
}

export default ProposalTimelineActions;
