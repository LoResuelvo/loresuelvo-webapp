import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AwaitingPaymentSection from "./AwaitingPaymentSection";
import type { ServiceProposalSummary } from "@/domain/messaging/types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

vi.mock("@/components/messaging/proposals/ServiceProposalDetailModal", () => ({
  default: ({ proposal }: { proposal: ServiceProposalSummary }) => (
    <div data-testid="service-proposal-detail-modal">{proposal.description}</div>
  ),
}));

const proposal: ServiceProposalSummary = {
  id: 7,
  conversationId: 70,
  amountCents: 10300000,
  scheduledOn: "2026-12-01T12:00:00Z",
  description: "Recarga de gas",
  estimatedDurationMinutes: 150,
  status: "accepted",
  createdOn: "2026-11-20T10:00:00Z",
  counterpart: { id: 5, role: "consumer", name: "Sol", surname: "Echeverría" },
};

describe("AwaitingPaymentSection", () => {
  it("renders nothing when no client owes a balance", () => {
    const { container } = render(<AwaitingPaymentSection jobs={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("lists who owes what and opens that job", () => {
    render(<AwaitingPaymentSection jobs={[{ proposal, balanceCents: 8240000 }]} />);

    const section = screen.getByRole("region", { name: "Esperan el pago" });
    const row = within(section).getByRole("button", { name: "Ver trabajo con Sol Echeverría" });
    expect(row).toHaveTextContent("Trabajo del martes 1 de diciembre");
    expect(row).toHaveTextContent(/\$\s82\.400/);

    fireEvent.click(row);

    expect(screen.getByTestId("service-proposal-detail-modal")).toHaveTextContent("Recarga de gas");
  });

  it("shows the three oldest and links to the rest", () => {
    const jobs = Array.from({ length: 4 }, (_, index) => ({
      proposal: { ...proposal, id: index + 1, counterpart: { ...proposal.counterpart, surname: `Cliente ${index + 1}` } },
      balanceCents: 1000000,
    }));
    render(<AwaitingPaymentSection jobs={jobs} />);

    const section = screen.getByRole("region", { name: "Esperan el pago" });
    expect(within(section).getAllByRole("listitem")).toHaveLength(3);
    expect(within(section).queryByText("Sol Cliente 4")).not.toBeInTheDocument();
    expect(within(section).getByRole("link", { name: "Ver todos (4)" })).toHaveAttribute("href", "/prestador/trabajos");
  });

  it("has no link while every job fits", () => {
    render(<AwaitingPaymentSection jobs={[{ proposal, balanceCents: 8240000 }]} />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
