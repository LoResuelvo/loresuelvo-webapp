"use client";

import type { ServiceProposalSummary } from "@/domain/messaging/types";
import { ServiceProposal } from "@/domain/messaging/ServiceProposal";
import { t } from "@/infrastructure/i18n/translations";
import { formatTime } from "@/lib/date/date-utils";
import { describeJobSchedule } from "@/lib/date/job-schedule";
import { formatSummaryAmount } from "@/lib/payments/payment-utils";
import { cn } from "@/lib/utils";
import ProposalTimelineActions from "./ProposalTimelineActions";
import { JobScheduleRows } from "./JobScheduleRows";

export interface ProposalTimelineCardProps {
  proposal: ServiceProposalSummary;
  isProvider: boolean;
  onClick: () => void;
  className?: string;
}

const STATUS_TEXT_COLOR: Record<string, string> = {
  pending: "text-brand-accent-fg",
  accepted: "text-badge-success-fg",
  rejected: "text-muted-foreground",
};

export function ProposalTimelineCard({ proposal, isProvider, onClick, className }: ProposalTimelineCardProps) {
  const status = ServiceProposal.getStatusBadge(proposal.status);
  const title = isProvider
    ? t.serviceProposals.chatPanel.ownProposalTitle
    : t.serviceProposals.chatPanel.proposalFrom(proposal.counterpart.name);
  const amount = formatSummaryAmount(proposal.amountCents);
  const schedule = describeJobSchedule(proposal.scheduledOn, proposal.estimatedDurationMinutes);
  const isRejected = proposal.status === "rejected";

  return (
    <div
      data-testid="service-proposal-panel"
      data-proposal-id={proposal.id}
      className={cn("my-3 flex w-full", isProvider ? "justify-end" : "justify-start", className)}
    >
      <article
        onClick={onClick}
        aria-label={title}
        className={cn(
          "w-full max-w-sm cursor-pointer rounded-2xl border border-brand-line bg-white px-4 py-3 transition-colors hover:border-brand-primary/30",
          isProvider ? "rounded-tr-sm" : "rounded-tl-sm",
        )}
      >
        <p className="text-small text-muted-foreground">
          {title} · <span className={cn("font-medium", STATUS_TEXT_COLOR[proposal.status])}>{status.label}</span>
        </p>

        {isRejected ? (
          <p className="mt-1 text-body text-muted-foreground tabular-nums">
            <span data-testid="proposal-panel-amount" className="line-through">{amount}</span>
            {" · "}
            <span data-testid="proposal-panel-schedule">{schedule.day}</span>
          </p>
        ) : (
          <>
            <p data-testid="proposal-panel-amount" className="mt-1 text-xl font-semibold text-foreground tabular-nums">
              {amount}
            </p>
            <JobScheduleRows
              testId="proposal-panel-schedule"
              scheduledOn={proposal.scheduledOn}
              durationMinutes={proposal.estimatedDurationMinutes}
              className="mt-2"
            />
            {proposal.description && (
              <p
                data-testid="proposal-panel-description"
                className="mt-2 line-clamp-2 break-words text-small leading-relaxed text-muted-foreground"
                title={proposal.description}
              >
                {proposal.description}
              </p>
            )}
          </>
        )}

        <div className={cn("flex items-center justify-between gap-3", isRejected ? "mt-1" : "mt-4")}>
          <ProposalTimelineActions proposal={proposal} isProvider={isProvider} onClick={onClick} />
          {proposal.createdOn && (
            <time className="text-caption text-muted-foreground/70 tabular-nums">{formatTime(proposal.createdOn)}</time>
          )}
        </div>
      </article>
    </div>
  );
}

export default ProposalTimelineCard;
