import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProposalTimelineCard } from "./ProposalTimelineCard";
import type { ServiceProposalSummary } from "@/domain/messaging/types";

const mockProposal: ServiceProposalSummary = {
  id: 42,
  conversationId: 10,
  amountCents: 3000000,
  scheduledOn: "2026-09-01T15:00:00Z",
  description: "Reparación completa de grifería y cañería con repuestos incluidos.",
  estimatedDurationMinutes: 60,
  status: "pending",
  createdOn: "2026-08-18T14:22:00Z",
  counterpart: {
    id: 5,
    role: "provider",
    name: "Juan",
    surname: "Pérez",
  },
};

describe("ProposalTimelineCard", () => {
  it("shows who sent it, its status, amount, date and description", () => {
    render(<ProposalTimelineCard proposal={mockProposal} isProvider={false} onClick={vi.fn()} />);

    expect(screen.getByRole("article", { name: "Propuesta de Juan" })).toBeInTheDocument();
    expect(screen.getByText("Pendiente")).toBeInTheDocument();
    expect(screen.getByTestId("proposal-panel-amount")).toHaveTextContent("$ 30.000");
    expect(screen.getByTestId("proposal-panel-schedule")).toHaveTextContent("Martes 1 de septiembre");
    expect(screen.getByTestId("proposal-panel-schedule")).toHaveTextContent("De 12:00 a 13:00 hs");
    expect(screen.getByTestId("proposal-panel-description")).toHaveTextContent(/Reparación completa/);
    expect(screen.getByText("11:22")).toBeInTheDocument();
  });

  it("titles the provider's own proposal", () => {
    render(<ProposalTimelineCard proposal={mockProposal} isProvider onClick={vi.fn()} />);

    expect(screen.getByRole("article", { name: "Tu propuesta" })).toBeInTheDocument();
  });

  it("shrinks a rejected proposal so it does not compete with the current one", () => {
    render(<ProposalTimelineCard proposal={{ ...mockProposal, status: "rejected" }} isProvider onClick={vi.fn()} />);

    expect(screen.getByText("Rechazada")).toBeInTheDocument();
    expect(screen.getByTestId("proposal-panel-amount")).toHaveClass("line-through");
    expect(screen.queryByTestId("proposal-panel-description")).not.toBeInTheDocument();
  });

  it("calls onClick when clicking the action button", () => {
    const handleClick = vi.fn();
    render(
      <ProposalTimelineCard
        proposal={mockProposal}
        isProvider={false}
        onClick={handleClick}
      />,
    );

    const button = screen.getByRole("button", { name: /revisar y pagar seña/i });
    fireEvent.click(button);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("aligns card to left for consumer and right for provider", () => {
    const { rerender } = render(
      <ProposalTimelineCard
        proposal={mockProposal}
        isProvider={false}
        onClick={vi.fn()}
      />,
    );

    expect(screen.getByTestId("service-proposal-panel")).toHaveClass("justify-start");

    rerender(
      <ProposalTimelineCard
        proposal={mockProposal}
        isProvider={true}
        onClick={vi.fn()}
      />,
    );

    expect(screen.getByTestId("service-proposal-panel")).toHaveClass("justify-end");
  });
});
