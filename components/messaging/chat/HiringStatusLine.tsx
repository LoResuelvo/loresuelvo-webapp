import type { ServiceProposalSummary } from "@/domain/messaging/types";
import { t } from "@/infrastructure/i18n/translations";
import { formatLongDate, formatTime } from "@/lib/date/date-utils";
import { formatSummaryAmount } from "@/lib/payments/payment-utils";

interface HiringStatusLineProps {
  proposal: ServiceProposalSummary;
  isProvider: boolean;
}

function describeProposal(proposal: ServiceProposalSummary, isProvider: boolean): string {
  const copy = t.messaging.hiringStatus;
  if (proposal.status === "accepted") {
    return copy.jobOn(formatLongDate(proposal.scheduledOn), formatTime(proposal.scheduledOn));
  }
  if (proposal.status === "rejected") return copy.rejected;
  const amount = formatSummaryAmount(proposal.amountCents);
  return isProvider ? copy.sent(amount) : copy.received(amount);
}

export function HiringStatusLine({ proposal, isProvider }: HiringStatusLineProps) {
  return (
    <p className="truncate text-body-sm text-foreground/75 tabular-nums">{describeProposal(proposal, isProvider)}</p>
  );
}
