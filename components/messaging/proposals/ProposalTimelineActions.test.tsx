import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProposalTimelineActions from "./ProposalTimelineActions";
import type { ServiceProposalSummary } from "@/domain/messaging/types";

const mockProposal: ServiceProposalSummary = {
  id: 42,
  conversationId: 10,
  amountCents: 3000000,
  scheduledOn: "2026-09-01T15:00:00Z",
  description: "Reparación",
  estimatedDurationMinutes: 60,
  status: "pending",
  createdOn: "2026-08-18T14:22:00Z",
  counterpart: { id: 5, role: "provider", name: "Juan", surname: "Pérez" },
};

describe("ProposalTimelineActions", () => {
  it.each([
    { status: "pending" as const, isProvider: false, label: "Revisar y pagar seña" },
    { status: "pending" as const, isProvider: true, label: "Ver propuesta" },
    { status: "accepted" as const, isProvider: false, label: "Ver trabajo" },
    { status: "rejected" as const, isProvider: true, label: "Ver propuesta" },
  ])("offers '$label' for a $status proposal (provider=$isProvider)", ({ status, isProvider, label }) => {
    const onClick = vi.fn();
    render(<ProposalTimelineActions proposal={{ ...mockProposal, status }} isProvider={isProvider} onClick={onClick} />);

    fireEvent.click(screen.getByRole("button", { name: label }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
