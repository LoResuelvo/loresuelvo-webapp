import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ChatHeaderActions from "./ChatHeaderActions";

describe("ChatHeaderActions", () => {
  it("asks the consumer to review a pending proposal", () => {
    const onOpenProposal = vi.fn();
    const pendingProposal = {
      id: 42,
      conversationId: 10,
      amountCents: 3000000,
      scheduledOn: "2026-09-01T15:00:00Z",
      description: "Reparación",
      estimatedDurationMinutes: 60,
      status: "pending" as const,
      createdOn: "2026-08-18T14:00:00Z",
      counterpart: { id: 1, role: "provider" as const, name: "Juan", surname: "Perez" },
    };
    const { rerender } = render(
      <ChatHeaderActions
        conversationState={{ pending: false, isProvider: false }}
        serviceProposal={pendingProposal}
        actions={{ onOpenProposal }}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Revisar propuesta" }));
    expect(onOpenProposal).toHaveBeenCalledTimes(1);

    rerender(
      <ChatHeaderActions
        conversationState={{ pending: false, isProvider: true }}
        serviceProposal={pendingProposal}
        actions={{ onOpenProposal }}
      />
    );
    expect(screen.queryByRole("button", { name: "Revisar propuesta" })).not.toBeInTheDocument();
  });

  it("shows no action while the request and proposals are still loading", () => {
    const { container } = render(
      <ChatHeaderActions
        conversationState={{ pending: false, isProvider: true }}
        jobRequest={undefined}
        serviceProposal={undefined}
        actions={{ onCreateProposal: vi.fn(), onViewJobRequest: vi.fn() }}
      />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("only offers to see the job once the proposal was accepted", () => {
    render(
      <ChatHeaderActions
        conversationState={{ pending: false, isProvider: true }}
        serviceProposal={{
          id: 42,
          conversationId: 10,
          amountCents: 3000000,
          scheduledOn: "2026-12-09T15:30:00Z",
          description: "Reparación",
          estimatedDurationMinutes: 60,
          status: "accepted",
          createdOn: "2026-12-01T14:00:00Z",
          counterpart: { id: 1, role: "consumer", name: "Lucía", surname: "Torres" },
        }}
        actions={{ onOpenProposal: vi.fn(), onCreateProposal: vi.fn() }}
      />
    );

    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Ver trabajo"]);
  });

  it("renders view job request button and calls onViewJobRequest", () => {
    const handleViewJobRequest = vi.fn();
    render(
      <ChatHeaderActions
        conversationState={{
          pending: false,
        }}
        jobRequest={{
          title: "Reparación",
          description: "Descripción",
        }}
        actions={{
          onViewJobRequest: handleViewJobRequest,
        }}
      />
    );

    const button = screen.getByRole("button", { name: /ver solicitud/i });
    expect(button).toBeInTheDocument();
    fireEvent.click(button);
    expect(handleViewJobRequest).toHaveBeenCalledTimes(1);
  });

  it("renders accept button when pending and onAccept provided", () => {
    const handleAccept = vi.fn();
    render(
      <ChatHeaderActions
        conversationState={{
          pending: true,
        }}
        actions={{
          onAccept: handleAccept,
        }}
      />
    );

    const button = screen.getByRole("button", { name: /ver solicitud/i });
    expect(button).toBeInTheDocument();
    fireEvent.click(button);
    expect(handleAccept).toHaveBeenCalledTimes(1);
  });

  it("renders only one request button for a provider with a pending job request", () => {
    const handleAccept = vi.fn();
    const handleViewJobRequest = vi.fn();

    render(
      <ChatHeaderActions
        conversationState={{
          pending: true,
          isProvider: true,
        }}
        jobRequest={{
          title: "Reparación",
          description: "Descripción",
        }}
        actions={{
          onAccept: handleAccept,
          onViewJobRequest: handleViewJobRequest,
        }}
      />
    );

    const buttons = screen.getAllByRole("button", { name: /ver solicitud/i });
    expect(buttons).toHaveLength(1);

    fireEvent.click(buttons[0]);
    expect(handleAccept).toHaveBeenCalledTimes(1);
    expect(handleViewJobRequest).not.toHaveBeenCalled();
  });

  describe("creating a proposal", () => {
    const proposal = {
      id: 42,
      conversationId: 10,
      amountCents: 3000000,
      scheduledOn: "2026-09-01T15:00:00Z",
      description: "Reparación",
      estimatedDurationMinutes: 60,
      createdOn: "2026-08-18T14:00:00Z",
      counterpart: { id: 1, role: "consumer" as const, name: "Lucía", surname: "Torres" },
    };

    it.each([
      { case: "no proposal yet", serviceProposal: null },
      { case: "the last one was rejected", serviceProposal: { ...proposal, status: "rejected" as const } },
    ])("offers it to the provider when there is $case", ({ serviceProposal }) => {
      const onCreateProposal = vi.fn();
      render(
        <ChatHeaderActions
          conversationState={{ isProvider: true }}
          serviceProposal={serviceProposal}
          actions={{ onCreateProposal }}
        />
      );

      fireEvent.click(screen.getByRole("button", { name: "Crear propuesta" }));

      expect(onCreateProposal).toHaveBeenCalledTimes(1);
    });

    it.each([
      { case: "proposals are still loading", serviceProposal: undefined },
      { case: "a proposal is waiting for an answer", serviceProposal: { ...proposal, status: "pending" as const } },
      { case: "a proposal was accepted", serviceProposal: { ...proposal, status: "accepted" as const } },
    ])("does not offer it when $case", ({ serviceProposal }) => {
      render(
        <ChatHeaderActions
          conversationState={{ isProvider: true }}
          serviceProposal={serviceProposal}
          actions={{ onCreateProposal: vi.fn() }}
        />
      );

      expect(screen.queryByRole("button", { name: "Crear propuesta" })).not.toBeInTheDocument();
    });
  });
});
