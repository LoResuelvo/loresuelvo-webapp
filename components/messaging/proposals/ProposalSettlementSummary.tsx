import type { ServiceProposalSummary } from "@/domain/messaging/types";
import type { WorkOrderStatus } from "@/domain/work-order/types";
import { t } from "@/infrastructure/i18n/translations";
import { formatSummaryAmount } from "@/lib/payments/payment-utils";

export interface ProposalSettlementSummaryProps {
  proposal: ServiceProposalSummary;
  /** Once the balance is paid it stops being something to collect. */
  workOrderStatus?: WorkOrderStatus;
}

/**
 * One-line money summary tailored to each party: what the consumer pays now,
 * or what the provider already received and still has to collect.
 */
export function ProposalSettlementSummary({ proposal, workOrderStatus }: ProposalSettlementSummaryProps) {
  const terms = proposal.bookingTerms;
  if (!terms) return null;

  const isConsumer = proposal.counterpart.role === "provider";
  const copy = t.serviceProposals.chatPanel.settlement;

  if (isConsumer && proposal.status === "pending") {
    return (
      <p
        data-testid="proposal-deposit-highlight"
        className="rounded-md border border-brand-accent bg-brand-accent-soft px-3 py-2.5 text-sm text-brand-primary"
      >
        <span className="font-semibold tabular-nums">
          {copy.consumerPaysNow(formatSummaryAmount(terms.amountDueNowCents))}
        </span>
        <span className="text-muted-foreground"> · {copy.consumerRestLater}</span>
      </p>
    );
  }

  if (!isConsumer && proposal.status === "accepted") {
    return (
      <dl data-testid="proposal-provider-settlement" className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <div className="flex gap-1.5">
          <dt className="text-muted-foreground">{copy.providerDepositReceived}</dt>
          <dd className="font-semibold text-foreground tabular-nums">{formatSummaryAmount(terms.depositCents)}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="text-muted-foreground">
            {workOrderStatus === "paid" ? copy.providerBalanceCollected : copy.providerBalanceToCollect}
          </dt>
          <dd className="font-semibold text-foreground tabular-nums">
            {formatSummaryAmount(terms.remainingServiceBalanceCents)}
          </dd>
        </div>
      </dl>
    );
  }

  return null;
}
