import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import React from "react";
import { ProposalStatusSection } from "./ProposalStatusSection";
import { ProposalActionsSection } from "./ProposalActionsSection";
import { ServiceProposalSummary } from "@/domain/messaging/types";
import type { BookingTerms } from "@/domain/payment/types";

vi.mock("@/components/payments/BookingDepositPayment", () => ({
  BookingDepositPayment: ({ pricing }: { pricing: { amountDueNowCents: number } }) => (
    <div data-testid="booking-deposit-payment">{pricing.amountDueNowCents}</div>
  ),
}));

describe("ServiceProposalDetail Sections", () => {
  const proposal: ServiceProposalSummary = {
    id: 1,
    conversationId: 100,
    amountCents: 1500000,
    scheduledOn: "2026-08-20T10:00:00Z",
    description: "Reparación de cañería",
    estimatedDurationMinutes: 90,
    status: "pending",
    createdOn: "2026-08-01T10:00:00Z",
    counterpart: {
      id: 2,
      role: "provider",
      name: "Juan",
      surname: "Pérez",
      categoryName: "Plomería",
    },
  };

  describe("ProposalStatusSection", () => {
    it("renders counterpart information and details", () => {
      const onViewConversation = vi.fn();
      render(
        <ProposalStatusSection
          proposal={proposal}
          onViewConversation={onViewConversation}
          isProvider={false}
        />
      );

      expect(screen.getByText("Juan Pérez")).toBeInTheDocument();
      expect(screen.getByText("Plomería")).toBeInTheDocument();
      expect(screen.getByText("Reparación de cañería")).toBeInTheDocument();
      expect(screen.getByText("Dura aproximadamente 1 h 30 min")).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /ver conversación/i }));
      expect(onViewConversation).toHaveBeenCalledWith(100);
    });
  });

  describe("ProposalActionsSection", () => {
    const bookingTerms: BookingTerms = {
      currency: "ARS",
      serviceTotalCents: 1500000,
      depositCents: 300000,
      remainingServiceBalanceCents: 1200000,
      platformFeeTotalCents: 150000,
      platformFeeDueNowCents: 30000,
      remainingPlatformFeeCents: 120000,
      amountDueNowCents: 330000,
      remainingAmountDueCents: 1320000,
      contractTotalCents: 1650000,
      bookingPaymentDeadline: "2026-08-10T10:00:00Z",
    };

    it("offers the deposit payment to the consumer answering a pending proposal", () => {
      render(<ProposalActionsSection proposal={{ ...proposal, bookingTerms }} />);

      expect(screen.getByTestId("booking-deposit-payment")).toHaveTextContent("330000");
    });

    it("offers nothing once the proposal was answered or to the provider who sent it", () => {
      const { rerender } = render(
        <ProposalActionsSection proposal={{ ...proposal, bookingTerms, status: "accepted" }} />
      );
      expect(screen.queryByTestId("booking-deposit-payment")).not.toBeInTheDocument();

      rerender(
        <ProposalActionsSection
          proposal={{ ...proposal, bookingTerms, counterpart: { ...proposal.counterpart, role: "consumer" } }}
        />
      );
      expect(screen.queryByTestId("booking-deposit-payment")).not.toBeInTheDocument();
    });
  });
});
