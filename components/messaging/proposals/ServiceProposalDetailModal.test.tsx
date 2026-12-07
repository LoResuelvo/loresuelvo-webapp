import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import ServiceProposalDetailModal from "./ServiceProposalDetailModal";
import { ServiceProposalSummary } from "@/domain/messaging/types";
import { t } from "@/infrastructure/i18n/translations";
import * as workOrderActions from "@/app/work-orders/actions";

vi.mock("@/app/work-orders/actions", () => ({
  getWorkOrderByProposalAction: vi.fn().mockResolvedValue({ ok: true, workOrder: null }),
  reportWorkCompletionAction: vi.fn().mockResolvedValue({ ok: true }),
  getWorkOrderDetailAction: vi.fn().mockResolvedValue({ ok: false, status: 500 }),
}));

vi.mock("@/app/job-requests/actions", () => ({
  getConversationJobRequestAction: vi.fn().mockResolvedValue({ ok: false, status: 404 }),
}));

describe("ServiceProposalDetailModal", () => {
  const proposal: ServiceProposalSummary = {
    id: 1,
    conversationId: 100,
    amountCents: 1500000,
    scheduledOn: "2026-08-20T10:00:00Z",
    description: "Reparación de cañería de agua en cocina",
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

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(workOrderActions.getWorkOrderByProposalAction).mockResolvedValue({
      ok: true,
      workOrder: null,
    });
  });

  it("waits for the real order identity and preserves calendar status if detail fails", async () => {
    let resolveOrder!: (result: Awaited<ReturnType<typeof workOrderActions.getWorkOrderByProposalAction>>) => void;
    vi.mocked(workOrderActions.getWorkOrderByProposalAction).mockReturnValue(new Promise((resolve) => {
      resolveOrder = resolve;
    }));
    render(<ServiceProposalDetailModal
      proposal={{ ...proposal, id: 42, status: "accepted" }}
      calendarConnection={{ state: "ready", status: "connected" }}
      onClose={vi.fn()}
    />);

    expect(screen.getByTestId("work-order-detail-loading")).toBeInTheDocument();
    expect(screen.getByText("Google Calendar vinculado")).toBeInTheDocument();
    expect(workOrderActions.getWorkOrderDetailAction).not.toHaveBeenCalled();
    await act(async () => resolveOrder({ ok: true, workOrder: {
      id: 10, serviceProposalId: 42, status: "scheduled", amountCents: 1500000,
      scheduledOn: proposal.scheduledOn, description: proposal.description,
      acceptedOn: proposal.createdOn,
    } }));

    expect(await screen.findByTestId("work-order-detail-error")).toBeInTheDocument();
    expect(workOrderActions.getWorkOrderDetailAction).toHaveBeenCalledWith(10);
    expect(workOrderActions.getWorkOrderDetailAction).not.toHaveBeenCalledWith(42);
    expect(screen.getByText("Google Calendar vinculado")).toBeInTheDocument();
  });

  it("renders modal with proposal details", () => {
    render(<ServiceProposalDetailModal proposal={proposal} onClose={vi.fn()} />);

    expect(screen.getByText("Juan Pérez")).toBeInTheDocument();
    expect(screen.getByText("Plomería")).toBeInTheDocument();
    expect(screen.getByText("Falta pagar la seña")).toBeInTheDocument();
    expect(screen.getByText("Reparación de cañería de agua en cocina")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Tengo un problema con este trabajo" })).not.toBeInTheDocument();
    expect(screen.getByText("Dura aproximadamente 1 h 30 min")).toBeInTheDocument();
  });

  it("calls onViewConversation when clicking 'Ver conversación'", async () => {
    const user = userEvent.setup();
    const onViewConversation = vi.fn();

    render(
      <ServiceProposalDetailModal
        proposal={proposal}
        onClose={vi.fn()}
        onViewConversation={onViewConversation}
      />
    );

    const button = screen.getByRole("button", { name: /ver conversación/i });
    await user.click(button);

    expect(onViewConversation).toHaveBeenCalledWith(100);
  });

  it("calls onClose when clicking close button", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(<ServiceProposalDetailModal proposal={proposal} onClose={onClose} />);

    const closeButton = screen.getByRole("button", { name: /cerrar/i });
    await user.click(closeButton);

    expect(onClose).toHaveBeenCalled();
  });

  describe("once accepted", () => {
    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const acceptedByConsumer: ServiceProposalSummary = {
      ...proposal,
      status: "accepted",
      scheduledOn: pastDate,
      counterpart: { id: 10, role: "consumer", name: "María", surname: "Fernández" },
    };
    const workOrder = {
      id: 5,
      serviceProposalId: 1,
      status: "scheduled" as const,
      amountCents: 1500000,
      scheduledOn: pastDate,
      description: proposal.description,
      acceptedOn: pastDate,
    };

    beforeEach(() => {
      vi.mocked(workOrderActions.getWorkOrderByProposalAction).mockResolvedValue({ ok: true, workOrder });
      vi.mocked(workOrderActions.getWorkOrderDetailAction).mockResolvedValue({
        ok: true,
        detail: { ...workOrder, consumerId: 10, providerId: 2 },
      });
    });

    it("opens as the job card instead of the proposal", async () => {
      render(<ServiceProposalDetailModal proposal={acceptedByConsumer} onClose={vi.fn()} />);

      expect(
        screen.getByRole("dialog", { name: t.workOrderDetail.workWith("María") })
      ).toBeInTheDocument();
      expect(await screen.findByTestId("hiring-progress-steps")).toBeInTheDocument();
      expect(workOrderActions.getWorkOrderDetailAction).toHaveBeenCalledWith(5);
      expect(screen.queryByTestId("service-proposal-detail-modal")).not.toBeInTheDocument();
    });

    it("lets the provider report the job as done in the same window and come back", async () => {
      const user = userEvent.setup();
      render(<ServiceProposalDetailModal proposal={acceptedByConsumer} onClose={vi.fn()} />);

      await user.click(
        await screen.findByRole("button", { name: t.workOrderCompletion.informCompletionButton })
      );

      expect(screen.getAllByRole("dialog")).toHaveLength(1);
      expect(screen.getByRole("dialog", { name: t.workOrderCompletion.modalTitle })).toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: t.workOrderDetail.backTo(t.workOrderDetail.workWith("María")) })
      );

      expect(
        screen.getByRole("dialog", { name: t.workOrderDetail.workWith("María") })
      ).toBeInTheDocument();
    });

    it("does not offer the consumer to report the job as done", async () => {
      render(
        <ServiceProposalDetailModal
          proposal={{ ...acceptedByConsumer, counterpart: { id: 7, role: "provider", name: "Juan", surname: "Pérez" } }}
          onClose={vi.fn()}
        />
      );

      expect(await screen.findByTestId("hiring-progress-steps")).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: t.workOrderCompletion.informCompletionButton })
      ).not.toBeInTheDocument();
    });

    it("stays a proposal when it has no work order", async () => {
      vi.mocked(workOrderActions.getWorkOrderByProposalAction).mockResolvedValue({ ok: true, workOrder: null });

      render(<ServiceProposalDetailModal proposal={acceptedByConsumer} onClose={vi.fn()} />);

      expect(await screen.findByTestId("service-proposal-detail-modal")).toBeInTheDocument();
      expect(
        screen.getByRole("dialog", { name: t.serviceProposals.chatPanel.proposalFor("María") })
      ).toBeInTheDocument();
    });
  });
});
