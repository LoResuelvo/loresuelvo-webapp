import type { ServiceProposalSummary } from "@/domain/messaging/types";
import type { WorkOrderStatus } from "@/domain/work-order/types";
import { t } from "@/infrastructure/i18n/translations";
import { formatSummaryAmount } from "@/lib/payments/payment-utils";

export interface ProposalSettlementSummaryProps {
  proposal: ServiceProposalSummary;
  /** Once the balance is paid it stops being something to collect. */
  workOrderStatus?: WorkOrderStatus;
}

/** What the provider already received and still has to collect for an accepted job. */
export function ProposalSettlementSummary({ proposal, workOrderStatus }: ProposalSettlementSummaryProps) {
  const terms = proposal.bookingTerms;
  const isProvider = proposal.counterpart.role === "consumer";
  if (!terms || !isProvider || proposal.status !== "accepted") return null;

  const copy = t.serviceProposals.chatPanel.settlement;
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
