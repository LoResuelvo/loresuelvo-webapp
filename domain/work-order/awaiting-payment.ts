import type { ServiceProposalSummary } from "@/domain/messaging/types";
import type { WorkOrder } from "./types";

export interface JobAwaitingPayment {
  readonly proposal: ServiceProposalSummary;
  readonly balanceCents: number;
}

export function jobsAwaitingPayment(
  proposals: readonly ServiceProposalSummary[],
  workOrders: readonly WorkOrder[]
): JobAwaitingPayment[] {
  const awaitingProposalIds = new Set(
    workOrders.filter((order) => order.status === "awaiting_payment").map((order) => order.serviceProposalId)
  );

  return proposals
    .filter((proposal) => awaitingProposalIds.has(proposal.id))
    .sort((a, b) => new Date(a.scheduledOn).getTime() - new Date(b.scheduledOn).getTime())
    .map((proposal) => ({
      proposal,
      balanceCents: proposal.bookingTerms?.remainingServiceBalanceCents ?? proposal.amountCents,
    }));
}
