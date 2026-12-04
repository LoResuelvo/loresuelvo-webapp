"use client";

import React from "react";
import type { ServiceProposalSummary } from "@/domain/messaging/types";
import { Duration } from "@/domain/shared/Duration";
import { ServiceProposal } from "@/domain/messaging/ServiceProposal";
import { Badge } from "@/components/ui/badge";
import { HiringProgressSteps } from "@/components/work-orders/HiringProgressSteps";
import { t } from "@/infrastructure/i18n/translations";
import { formatCompactDateTime, formatTime } from "@/lib/date/date-utils";
import { formatSummaryAmount } from "@/lib/payments/payment-utils";
import { getHiringPositionForProposal } from "@/lib/proposals/hiring-progress";
import { cn } from "@/lib/utils";
import ProposalTimelineActions from "./ProposalTimelineActions";

export interface ProposalTimelineCardProps {
  proposal: ServiceProposalSummary;
  isProvider: boolean;
  onClick: () => void;
  className?: string;
}

export function ProposalTimelineCard({
  proposal,
  isProvider,
  onClick,
  className,
}: ProposalTimelineCardProps) {
  const statusBadge = ServiceProposal.getStatusBadge(proposal.status);
  const title = isProvider
    ? t.serviceProposals.chatPanel.ownProposalTitle
    : t.serviceProposals.chatPanel.proposalFrom(proposal.counterpart.name);
  const scheduleLine = [
    formatCompactDateTime(proposal.scheduledOn),
    Duration.format(proposal.estimatedDurationMinutes),
  ].filter(Boolean).join(" · ");

  return (
    <div
      data-testid="service-proposal-panel"
      data-proposal-id={proposal.id}
      className={cn(
        "w-full flex my-3",
        isProvider ? "justify-end" : "justify-start",
        className,
      )}
    >
      <article
        onClick={onClick}
        aria-label={title}
        className="w-full max-w-sm sm:max-w-md cursor-pointer space-y-3 rounded-lg border border-brand-line border-l-4 border-l-brand-accent bg-white p-4 transition-colors hover:bg-brand-neutral/40"
      >
        <header className="flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-semibold text-brand-primary">{title}</h3>
          <Badge variant={statusBadge.variant} className="shrink-0">
            {statusBadge.label}
          </Badge>
        </header>

        <div className="space-y-1">
          <p
            data-testid="proposal-panel-amount"
            className="text-2xl font-bold leading-tight text-foreground tabular-nums"
          >
            {formatSummaryAmount(proposal.amountCents)}
          </p>
          <p data-testid="proposal-panel-schedule" className="text-sm font-medium text-muted-foreground tabular-nums">
            {scheduleLine}
          </p>
        </div>

        {proposal.description && (
          <p
            data-testid="proposal-panel-description"
            className="line-clamp-2 break-words text-sm leading-relaxed text-muted-foreground"
            title={proposal.description}
          >
            {proposal.description}
          </p>
        )}

        {proposal.status !== "rejected" && (
          <HiringProgressSteps position={getHiringPositionForProposal(proposal)} className="pt-1" />
        )}

        <ProposalTimelineActions
          proposal={proposal}
          isProvider={isProvider}
          onClick={onClick}
        />

        {proposal.createdOn && (
          <p className="text-right text-caption text-muted-foreground/70 tabular-nums">
            {formatTime(proposal.createdOn)}
          </p>
        )}
      </article>
    </div>
  );
}

export default ProposalTimelineCard;
