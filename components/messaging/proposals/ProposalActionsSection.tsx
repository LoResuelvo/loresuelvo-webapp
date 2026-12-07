import { ServiceProposalSummary } from "@/domain/messaging/types";
import { BookingDepositPayment } from "@/components/payments/BookingDepositPayment";

export interface ProposalActionsSectionProps {
  proposal: ServiceProposalSummary;
}

export function ProposalActionsSection({ proposal }: ProposalActionsSectionProps) {
  const isConsumerAnswering = proposal.status === "pending" && proposal.counterpart.role === "provider";
  if (!isConsumerAnswering || !proposal.bookingTerms) return null;

  return (
    <BookingDepositPayment
      serviceProposalId={proposal.id}
      pricing={{
        currency: proposal.bookingTerms.currency,
        depositCents: proposal.bookingTerms.depositCents,
        platformFeeDueNowCents: proposal.bookingTerms.platformFeeDueNowCents,
        amountDueNowCents: proposal.bookingTerms.amountDueNowCents,
      }}
      bookingTerms={proposal.bookingTerms}
      counterpartName={proposal.counterpart.name}
    />
  );
}
