import { render, screen, within, fireEvent, act, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi, beforeEach } from "vitest";
import ScheduledJobsSection from "./ScheduledJobsSection";
import { ServiceProposalSummary } from "@/domain/messaging/types";
import { getServiceProposalsAction } from "@/app/prestador/mensajes/actions";
import * as NotificationContextModule from "@/infrastructure/notifications/NotificationContext";
import type { ResourceListener } from "@/infrastructure/notifications/NotificationContext";
import { t } from "@/infrastructure/i18n/translations";

vi.mock("@/app/prestador/mensajes/actions", () => ({
  getServiceProposalsAction: vi.fn(),
}));

vi.mock("@/components/messaging/proposals/ServiceProposalDetailModal", () => ({
  default: ({ proposal, onViewConversation }: {
    proposal: ServiceProposalSummary;
    onViewConversation?: (conversationId: number) => void;
  }) => (
    <div data-testid="service-proposal-detail-modal">
      <span>{proposal.description}</span>
      <button onClick={() => onViewConversation?.(proposal.conversationId)}>
        Ver conversación
      </button>
    </div>
  ),
}));

const mockScheduledJobs: ServiceProposalSummary[] = [
  {
    id: 1,
    conversationId: 42,
    amountCents: 4500000,
    scheduledOn: "2026-07-05T10:00:00Z",
    description: "Reparación de grifería",
    estimatedDurationMinutes: 60,
    status: "accepted",
    createdOn: "2026-07-04T10:00:00Z",
    counterpart: {
      id: 5,
      role: "consumer",
      name: "Carlos",
      surname: "Méndez",
    }
  },
  {
    id: 2,
    conversationId: 43,
    amountCents: 8000000,
    scheduledOn: "2026-07-06T14:30:00Z",
    description: "Instalación de aire acondicionado",
    estimatedDurationMinutes: 120,
    status: "accepted",
    createdOn: "2026-07-04T10:00:00Z",
    counterpart: {
      id: 6,
      role: "consumer",
      name: "Laura",
      surname: "Pérez",
    }
  },
];

describe("ScheduledJobsSection", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.mocked(getServiceProposalsAction).mockReset();
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-07-04T12:00:00Z") });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows empty state message when there are no scheduled jobs", () => {
    render(<ScheduledJobsSection jobs={[]} />);

    const section = screen.getByRole("region", { name: "Próximos trabajos" });
    expect(within(section).getByText(t.providerHome.scheduledJobsSection.emptyState)).toBeInTheDocument();
  });

  it("renders each upcoming job with its client, amount and day", () => {
    render(<ScheduledJobsSection jobs={mockScheduledJobs} />);

    const section = screen.getByRole("region", { name: "Próximos trabajos" });
    const list = within(section).getByRole("list", { name: "Lista de próximos trabajos" });
    const items = within(list).getAllByRole("listitem");

    expect(items).toHaveLength(2);

    const carlosJob = items.find((item) => item.textContent?.includes("Carlos Méndez"));
    expect(carlosJob).toBeDefined();
    expect(within(carlosJob!).getByText("Reparación de grifería")).toBeInTheDocument();
    expect(within(carlosJob!).getByText(/\$\s45\.000/)).toBeInTheDocument();
    expect(within(carlosJob!).getByText("Domingo 5 de julio")).toBeInTheDocument();
    expect(within(list).queryByText("Aceptada")).not.toBeInTheDocument();
  });

  it("leaves out past jobs and lists the rest soonest first", () => {
    const pastJob = { ...mockScheduledJobs[0], id: 9, scheduledOn: "2026-06-20T10:00:00Z", description: "Trabajo viejo" };
    render(<ScheduledJobsSection jobs={[mockScheduledJobs[1], pastJob, mockScheduledJobs[0]]} />);

    const items = within(screen.getByRole("list", { name: "Lista de próximos trabajos" })).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining("Carlos Méndez"),
      expect.stringContaining("Laura Pérez"),
    ]);
    expect(screen.queryByText("Trabajo viejo")).not.toBeInTheDocument();
  });

  it("shows the next four jobs and links to all of them", () => {
    const jobs = Array.from({ length: 5 }, (_, index) => ({
      ...mockScheduledJobs[0],
      id: index + 1,
      scheduledOn: `2026-07-1${index}T10:00:00Z`,
    }));
    render(<ScheduledJobsSection jobs={jobs} />);

    expect(within(screen.getByRole("list", { name: "Lista de próximos trabajos" })).getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByRole("link", { name: t.providerHome.scheduledJobsSection.viewAll(5) })).toHaveAttribute("href", "/prestador/trabajos");
  });

  it("opens proposal detail modal when clicking a scheduled job card", () => {
    render(<ScheduledJobsSection jobs={mockScheduledJobs} />);
    
    const cards = screen.getAllByTestId("upcoming-job-card");
    fireEvent.click(cards[0]);

    expect(screen.getByTestId("service-proposal-detail-modal")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /ver conversación/i })).toBeInTheDocument();
  });

  it("refreshes mounted jobs and updates the open detail after a realtime event", async () => {
    let capturedCallback: ResourceListener | undefined;
    vi.spyOn(NotificationContextModule, "useResourceUpdate").mockImplementation(
      (_type, _id, callback: ResourceListener) => {
        capturedCallback = callback;
      }
    );
    const refreshedJobs: ServiceProposalSummary[] = [
      { ...mockScheduledJobs[0], description: "Reparación actualizada" },
      mockScheduledJobs[1],
      {
        ...mockScheduledJobs[0],
        id: 3,
        conversationId: 44,
        description: "Nuevo trabajo agendado",
        counterpart: { ...mockScheduledJobs[0].counterpart, id: 7, name: "Marta", surname: "Ríos" },
      },
    ];
    vi.mocked(getServiceProposalsAction).mockResolvedValue(refreshedJobs);

    const user = userEvent.setup();
    render(<ScheduledJobsSection jobs={mockScheduledJobs} />);
    expect(within(screen.getByRole("list", { name: "Lista de próximos trabajos" }))
      .getAllByRole("listitem")).toHaveLength(2);
    await user.click(screen.getAllByTestId("upcoming-job-card").find((card) => card.textContent?.includes("Carlos Méndez"))!);
    const modal = within(screen.getByTestId("service-proposal-detail-modal"));
    expect(modal.getByText("Reparación de grifería")).toBeInTheDocument();

    await act(async () => {
      capturedCallback?.({
        id: 30,
        userId: 1,
        type: "service_proposal_accepted",
        resourceType: "service_proposal",
        resourceId: 3,
        createdAt: "2026-07-06T10:00:00-03:00",
      });
    });

    expect(await modal.findByText("Reparación actualizada")).toBeInTheDocument();
    expect(await screen.findByText("Marta Ríos")).toBeInTheDocument();
    expect(within(screen.getByRole("list", { name: "Lista de próximos trabajos" }))
      .getAllByRole("listitem")).toHaveLength(3);
    expect(modal.queryByText("Reparación de grifería")).not.toBeInTheDocument();
  });

  it("preserves scheduled jobs and allows retry after a refresh failure", async () => {
    let capturedCallback: ResourceListener | undefined;
    vi.spyOn(NotificationContextModule, "useResourceUpdate").mockImplementation(
      (_type, _id, callback: ResourceListener) => {
        capturedCallback = callback;
      }
    );
    const recoveredJob: ServiceProposalSummary = {
      ...mockScheduledJobs[0],
      id: 3,
      conversationId: 44,
      description: "Trabajo recuperado",
      counterpart: { ...mockScheduledJobs[0].counterpart, id: 7, name: "Marta", surname: "Ríos" },
    };
    vi.mocked(getServiceProposalsAction)
      .mockRejectedValueOnce(new Error("Network failed"))
      .mockResolvedValueOnce([...mockScheduledJobs, recoveredJob]);

    render(<ScheduledJobsSection jobs={mockScheduledJobs} />);
    await act(async () => {
      capturedCallback?.({
        id: 31,
        userId: 1,
        type: "work_order_final_payment_approved",
        resourceType: "work_order",
        resourceId: 1,
        createdAt: "2026-07-06T10:00:00-03:00",
      });
    });

    expect(screen.getByText("Reparación de grifería")).toBeInTheDocument();
    expect(await screen.findByTestId("scheduled-jobs-refresh-error")).toHaveTextContent(
      t.notifications.refreshError.message
    );

    await userEvent.setup().click(screen.getByRole("button", { name: t.notifications.refreshError.retry }));
    expect(await screen.findByText("Marta Ríos")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByTestId("scheduled-jobs-refresh-error")).not.toBeInTheDocument());
    expect(within(screen.getByRole("list", { name: "Lista de próximos trabajos" }))
      .getAllByRole("listitem")).toHaveLength(3);
  });
});
