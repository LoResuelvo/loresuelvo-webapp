import { render, screen, fireEvent, within, act, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProposalHistoryView } from "./ProposalHistoryView";
import { getCurrentUserAction } from "@/app/api/me/actions";
import { ROUTES } from "@/lib/routes";
import { startCalendarAuthorizationAction } from "@/app/profile/calendar-actions";
import { getWorkOrderByProposalAction, getWorkOrderDetailAction, listMyWorkOrdersAction } from "@/app/work-orders/actions";
import { listClaimsAction } from "@/app/claims/actions";
import { t } from "@/infrastructure/i18n/translations";
import userEvent from "@testing-library/user-event";

import { getServiceProposalsAction } from "@/app/prestador/mensajes/actions";
import * as NotificationContextModule from "@/infrastructure/notifications/NotificationContext";
import type { ResourceListener } from "@/infrastructure/notifications/NotificationContext";

vi.mock("@/app/api/me/actions", () => ({ getCurrentUserAction: vi.fn() }));
vi.mock("@/app/profile/calendar-actions", () => ({ startCalendarAuthorizationAction: vi.fn() }));
vi.mock("@/app/prestador/mensajes/actions", () => ({
  getServiceProposalsAction: vi.fn(),
}));
vi.mock("@/app/work-orders/actions", () => ({
  getWorkOrderByProposalAction: vi.fn().mockResolvedValue({ ok: true, workOrder: null }),
  getWorkOrderDetailAction: vi.fn().mockResolvedValue({ ok: false, status: 500 }),
  listMyWorkOrdersAction: vi.fn().mockResolvedValue({ ok: true, workOrders: [] }),
}));
vi.mock("@/app/job-requests/actions", () => ({
  getConversationJobRequestAction: vi.fn().mockResolvedValue({ ok: true, jobRequest: null }),
}));
vi.mock("@/app/claims/actions", () => ({
  listClaimsAction: vi.fn().mockResolvedValue({ ok: true, data: { items: [], page: 1, limit: 100, total: 0 } }),
}));

const mockProposals = [
  {
    id: 1,
    conversationId: 2,
    amountCents: 1500000,
    scheduledOn: "2026-07-05T09:30:00-03:00",
    description: "Reparación",
    estimatedDurationMinutes: 60,
    status: "pending" as const,
    createdOn: "2026-07-04T10:00:00-03:00",
    counterpart: { id: 1, role: "consumer" as const, name: "Juan", surname: "Gómez" }
  },
  {
    id: 2,
    conversationId: 3,
    amountCents: 2000000,
    scheduledOn: "2026-07-06T10:00:00-03:00",
    description: "Pintura",
    estimatedDurationMinutes: 90,
    status: "accepted" as const,
    createdOn: "2026-07-05T10:00:00-03:00",
    counterpart: { id: 2, role: "consumer" as const, name: "Ana", surname: "Pérez" }
  }
];

async function waitForJobsLoaded() {
  await waitFor(() => expect(screen.queryByText(t.serviceProposals.jobs.loading)).not.toBeInTheDocument());
}

describe("ProposalHistoryView", () => {
  beforeEach(() => {
    vi.mocked(getCurrentUserAction).mockReset();
    vi.mocked(getCurrentUserAction).mockReturnValue(new Promise(() => {}));
    vi.mocked(startCalendarAuthorizationAction).mockReset();
    vi.mocked(getWorkOrderByProposalAction).mockResolvedValue({ ok: true, workOrder: null });
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({ ok: false, status: 500 });
    vi.mocked(listMyWorkOrdersAction).mockResolvedValue({ ok: true, workOrders: [] });
    vi.mocked(listClaimsAction).mockResolvedValue({ ok: true, data: { items: [], page: 1, limit: 100, total: 0 } });
  });

  it.each([
    { isProvider: false, surface: "list" }, { isProvider: true, surface: "list" },
    { isProvider: false, surface: "detail" }, { isProvider: true, surface: "detail" },
  ])("shows one safe account lookup error in $surface for provider=$isProvider", async ({ isProvider, surface }) => {
    vi.mocked(getCurrentUserAction).mockRejectedValue(new Error("Internal calendar account lookup failure"));
    const order = {
      id: 10, serviceProposalId: 2, consumerId: 10, providerId: 1, status: "scheduled" as const,
      amountCents: 2000000, scheduledOn: "2026-07-06T10:00:00-03:00", description: "Pintura",
      estimatedDurationMinutes: 90, acceptedOn: "2026-07-05T10:00:00Z",
    };
    vi.mocked(getWorkOrderByProposalAction).mockResolvedValue({ ok: true, workOrder: order });
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({ ok: true, detail: order });
    render(<ProposalHistoryView proposals={[{
      ...mockProposals[1], counterpart: { ...mockProposals[1].counterpart, role: isProvider ? "consumer" : "provider" },
    }]} isProvider={isProvider} />);
    const user = userEvent.setup();
    await screen.findByText(t.profile.calendar.orderConnectionError);
    await user.click(screen.getByRole("tab", { name: /^Por cerrar/ }));
    if (surface === "detail") {
      await user.click(screen.getByRole("button", { name: /^Ver detalles de propuesta/ }));
    }
    const target = surface === "detail"
      ? within(await screen.findByTestId("work-order-detail-modal"))
      : screen;
    expect(target.getByRole("status")).toHaveTextContent(t.profile.calendar.orderConnectionError);
    expect(screen.getAllByText(t.profile.calendar.orderConnectionError)).toHaveLength(1);
    expect(target.getByText("Pintura")).toBeInTheDocument();
    expect(screen.queryByText("Internal calendar account lookup failure")).not.toBeInTheDocument();
    expect(target.queryByText("Google Calendar vinculado")).not.toBeInTheDocument();
    expect(target.queryByText("Google Calendar requiere autorización")).not.toBeInTheDocument();
    expect(target.queryByText(t.profile.calendar.orderConnectionLoading)).not.toBeInTheDocument();
    expect(target.queryByRole("link", { name: "Mi perfil" })).not.toBeInTheDocument();
    expect(target.queryByRole("button", { name: t.profile.calendar.reauthorizeAction })).not.toBeInTheDocument();
    expect(getCurrentUserAction).toHaveBeenCalledTimes(1);
    expect(startCalendarAuthorizationAction).not.toHaveBeenCalled();
    if (surface === "detail") expect(getWorkOrderDetailAction).toHaveBeenCalledWith(10);
  });

  it.each([
    { isProvider: false, surface: "list" }, { isProvider: true, surface: "list" },
    { isProvider: false, surface: "detail" }, { isProvider: true, surface: "detail" },
  ])("keeps order data visible during the account lookup in $surface for provider=$isProvider", async ({ isProvider, surface }) => {
    const order = {
      id: 10, serviceProposalId: 2, consumerId: 10, providerId: 1, status: "scheduled" as const,
      amountCents: 2000000, scheduledOn: "2026-07-06T10:00:00-03:00", description: "Pintura",
      estimatedDurationMinutes: 90, acceptedOn: "2026-07-05T10:00:00Z",
    };
    vi.mocked(getWorkOrderByProposalAction).mockResolvedValue({ ok: true, workOrder: order });
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({ ok: true, detail: order });
    render(<ProposalHistoryView proposals={[{
      ...mockProposals[1], counterpart: { ...mockProposals[1].counterpart, role: isProvider ? "consumer" : "provider" },
    }]} isProvider={isProvider} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("tab", { name: /^Por cerrar/ }));
    if (surface === "detail") {
      await user.click(screen.getByRole("button", { name: /^Ver detalles de propuesta/ }));
    }
    const target = surface === "detail"
      ? within(await screen.findByTestId("work-order-detail-modal"))
      : screen;
    expect(target.getByRole("status")).toHaveTextContent("Consultando el estado de tu cuenta de Google Calendar…");
    expect(target.getByText("Pintura")).toBeInTheDocument();
    expect(target.queryByText("Google Calendar vinculado")).not.toBeInTheDocument();
    expect(target.queryByText("Google Calendar requiere autorización")).not.toBeInTheDocument();
    expect(target.queryByRole("link", { name: "Mi perfil" })).not.toBeInTheDocument();
    expect(getCurrentUserAction).toHaveBeenCalledTimes(1);
    expect(startCalendarAuthorizationAction).not.toHaveBeenCalled();
    if (surface === "detail") expect(getWorkOrderDetailAction).toHaveBeenCalledWith(10);
  });

  it.each([
    { isProvider: false, surface: "list" }, { isProvider: true, surface: "list" },
    { isProvider: false, surface: "detail" }, { isProvider: true, surface: "detail" },
  ])("retries a safe authorization failure in $surface for provider=$isProvider", async ({ isProvider, surface }) => {
    vi.mocked(getCurrentUserAction).mockResolvedValue({
      id: 10, firstName: "Ana", lastName: "Pérez", email: "ana@example.com",
      role: isProvider ? "provider" : "consumer", calendarConnectionStatus: "action_required",
    });
    const order = {
      id: 10, serviceProposalId: 2, consumerId: 10, providerId: 1, status: "scheduled" as const,
      amountCents: 2000000, scheduledOn: "2026-07-06T10:00:00-03:00", description: "Pintura",
      estimatedDurationMinutes: 90, acceptedOn: "2026-07-05T10:00:00Z",
    };
    vi.mocked(getWorkOrderByProposalAction).mockResolvedValue({ ok: true, workOrder: order });
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({ ok: true, detail: order });
    vi.mocked(startCalendarAuthorizationAction).mockResolvedValue({ ok: false, error: t.profile.calendar.authorizationError });
    render(<ProposalHistoryView proposals={[{
      ...mockProposals[1], counterpart: { ...mockProposals[1].counterpart, role: isProvider ? "consumer" : "provider" },
    }]} isProvider={isProvider} />);
    const user = userEvent.setup();
    await screen.findByRole("button", { name: t.profile.calendar.reauthorizeAction });
    await user.click(screen.getByRole("tab", { name: /^Por cerrar/ }));
    if (surface === "detail") {
      await user.click(screen.getByRole("button", { name: /^Ver detalles de propuesta/ }));
    }
    await user.click(screen.getByRole("button", { name: t.profile.calendar.reauthorizeAction }));
    expect(await screen.findByRole("alert")).toHaveTextContent(t.profile.calendar.authorizationError);
    if (surface === "list") {
      await user.click(screen.getByRole("button", { name: /^Ver detalles de propuesta/ }));
    }
    const modal = await screen.findByTestId("work-order-detail-modal");
    expect(within(modal).getByRole("alert")).toHaveTextContent(t.profile.calendar.authorizationError);
    expect(screen.getAllByText(t.profile.calendar.authorizationError)).toHaveLength(1);
    expect(screen.queryByText("Internal calendar provider failure")).not.toBeInTheDocument();
    expect(within(modal).getByText("Pintura")).toBeInTheDocument();
    await user.click(within(modal).getByRole("button", { name: t.profile.calendar.reauthorizeAction }));
    expect(await within(modal).findByRole("alert")).toHaveTextContent(t.profile.calendar.authorizationError);
    expect(startCalendarAuthorizationAction).toHaveBeenCalledTimes(2);
    expect(getCurrentUserAction).toHaveBeenCalledTimes(1);
    expect(modal).toBeVisible();
    expect(within(modal).getByText("Pintura")).toBeInTheDocument();
  });

  it.each([false, true])("shares a single pending authorization between list and order detail ($0)", async (isProvider) => {
    vi.mocked(getCurrentUserAction).mockResolvedValue({
      id: 10, firstName: "Ana", lastName: "Pérez", email: "ana@example.com",
      role: isProvider ? "provider" : "consumer", calendarConnectionStatus: "action_required",
    });
    vi.mocked(startCalendarAuthorizationAction).mockReturnValue(new Promise(() => {}));
    const order = {
      id: 10, serviceProposalId: 2, consumerId: 10, providerId: 1, status: "scheduled" as const,
      amountCents: 2000000, scheduledOn: "2026-07-06T10:00:00-03:00", description: "Pintura",
      estimatedDurationMinutes: 90, acceptedOn: "2026-07-05T10:00:00Z",
    };
    vi.mocked(getWorkOrderByProposalAction).mockResolvedValue({ ok: true, workOrder: order });
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({ ok: true, detail: order });
    render(<ProposalHistoryView proposals={[{
      ...mockProposals[1], counterpart: { ...mockProposals[1].counterpart, role: isProvider ? "consumer" : "provider" },
    }]} isProvider={isProvider} />);
    const user = userEvent.setup();
    const listAction = await screen.findByRole("button", { name: "Reautorizar Google Calendar" });

    await user.dblClick(listAction);
    expect(listAction).toBeDisabled();
    expect(listAction).toHaveAccessibleName("Conectando con Google Calendar…");
    await user.click(screen.getByRole("tab", { name: /^Por cerrar/ }));
    await user.click(screen.getByRole("button", { name: /^Ver detalles de propuesta/ }));

    expect(within(await screen.findByTestId("work-order-detail-modal"))
      .getByRole("button", { name: "Conectando con Google Calendar…" })).toBeDisabled();
    expect(startCalendarAuthorizationAction).toHaveBeenCalledTimes(1);
    expect(getCurrentUserAction).toHaveBeenCalledTimes(1);
  });

  it.each([false, true])("offers reauthorization in list and order detail with one account lookup ($0)", async (isProvider) => {
    const role = isProvider ? "provider" : "consumer";
    vi.mocked(getCurrentUserAction).mockResolvedValue({
      id: 10, firstName: "Ana", lastName: "Pérez", email: "ana@example.com",
      role, calendarConnectionStatus: "action_required",
    });
    const order = {
      id: 10, serviceProposalId: 2, consumerId: 10, providerId: 1, status: "scheduled" as const,
      amountCents: 2000000, scheduledOn: "2026-07-06T10:00:00-03:00", description: "Pintura",
      estimatedDurationMinutes: 90, acceptedOn: "2026-07-05T10:00:00Z",
    };
    vi.mocked(getWorkOrderByProposalAction).mockResolvedValue({ ok: true, workOrder: order });
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({ ok: true, detail: order });
    render(<ProposalHistoryView proposals={[{
      ...mockProposals[1], counterpart: { ...mockProposals[1].counterpart, role: isProvider ? "consumer" : "provider" },
    }]} isProvider={isProvider} />);

    expect(await screen.findByRole("button", { name: "Reautorizar Google Calendar" })).toBeEnabled();
    expect(screen.getByRole("status")).toHaveTextContent("Google Calendar requiere autorización");
    fireEvent.click(screen.getByRole("tab", { name: /^Por cerrar/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Ver detalles de propuesta/ }));

    const detail = within(await screen.findByTestId("work-order-detail-modal"));
    expect(detail.getByRole("status")).toHaveTextContent("Google Calendar requiere autorización");
    expect(detail.getByRole("button", { name: "Reautorizar Google Calendar" })).toBeEnabled();
    expect(getCurrentUserAction).toHaveBeenCalledTimes(1);
    expect(startCalendarAuthorizationAction).not.toHaveBeenCalled();
  });

  it.each([
    { isProvider: false, role: "consumer" as const, profileHref: ROUTES.consumer.profile },
    { isProvider: true, role: "provider" as const, profileHref: ROUTES.provider.profile },
  ])("invites a disconnected account to its role profile in the list ($role)", async ({ isProvider, role, profileHref }) => {
    vi.mocked(getCurrentUserAction).mockResolvedValue({
      id: 10, firstName: "Ana", lastName: "Pérez", email: "ana@example.com",
      role, calendarConnectionStatus: "disconnected",
    });
    render(<ProposalHistoryView proposals={mockProposals} isProvider={isProvider} />);

    expect(await screen.findByRole("link", { name: "Mi perfil" })).toHaveAttribute("href", profileHref);
    expect(screen.getByRole("status")).toHaveTextContent("Vinculá Google Calendar desde Mi perfil.");
    expect(getCurrentUserAction).toHaveBeenCalledTimes(1);
  });

  it("shares one account lookup across multiple cards and tab changes", async () => {
    vi.mocked(getCurrentUserAction).mockResolvedValue({
      id: 10, firstName: "Ana", lastName: "Pérez", email: "ana@example.com",
      role: "consumer", calendarConnectionStatus: "connected",
    });
    render(<ProposalHistoryView proposals={[
      mockProposals[0], { ...mockProposals[0], id: 3 }, mockProposals[1],
    ]} isProvider={false} />);
    await waitForJobsLoaded();

    expect(screen.getAllByTestId("proposal-card")).toHaveLength(2);
    expect(await screen.findByText("Google Calendar vinculado")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /^Por cerrar/ }));
    expect(screen.getByText("Ana Pérez")).toBeInTheDocument();
    expect(getCurrentUserAction).toHaveBeenCalledTimes(1);
  });

  it("renders proposals while the account lookup remains pending", async () => {
    render(<ProposalHistoryView proposals={mockProposals} isProvider={false} />);
    await waitForJobsLoaded();

    expect(screen.getByText("Juan Gómez")).toBeInTheDocument();
    expect(screen.queryByText("Google Calendar vinculado")).not.toBeInTheDocument();
  });

  it("waits for the job progress before choosing the default tab", async () => {
    render(<ProposalHistoryView proposals={mockProposals} isProvider={false} />);

    expect(within(screen.getByRole("tabpanel")).getByRole("status")).toHaveTextContent(t.serviceProposals.jobs.loading);
    expect(screen.queryByRole("tab", { selected: true })).not.toBeInTheDocument();
    await waitForJobsLoaded();
    expect(screen.getByRole("tab", { selected: true })).toBeInTheDocument();
  });

  it("uses the preloaded job progress and account status without asking again on mount", async () => {
    const order = {
      id: 10, serviceProposalId: 2, consumerId: 10, providerId: 1, status: "scheduled" as const,
      amountCents: 2000000, scheduledOn: "2026-07-06T10:00:00-03:00", description: "Pintura",
      estimatedDurationMinutes: 90, acceptedOn: "2026-07-05T10:00:00Z",
    };
    vi.mocked(listMyWorkOrdersAction).mockClear();
    vi.mocked(listClaimsAction).mockClear();
    render(<ProposalHistoryView
      proposals={mockProposals}
      isProvider={false}
      initialProgress={Promise.resolve({ workOrders: [order], claimReferences: [] })}
      initialCalendarConnection={Promise.resolve({ state: "ready" as const, status: "connected" as const })}
    />);

    expect(await screen.findByText("Google Calendar vinculado")).toBeInTheDocument();
    await waitForJobsLoaded();
    expect(screen.getByRole("tab", { selected: true })).toBeInTheDocument();
    expect(listMyWorkOrdersAction).not.toHaveBeenCalled();
    expect(listClaimsAction).not.toHaveBeenCalled();
    expect(getCurrentUserAction).not.toHaveBeenCalled();
  });

  it("keeps showing the account lookup as pending while the preloaded status arrives", async () => {
    render(<ProposalHistoryView
      proposals={mockProposals}
      isProvider={false}
      initialCalendarConnection={new Promise(() => {})}
    />);
    await waitForJobsLoaded();

    expect(screen.queryByText("Google Calendar vinculado")).not.toBeInTheDocument();
    expect(getCurrentUserAction).not.toHaveBeenCalled();
  });

  it("renders the four job tabs and the subtitle", () => {
    render(<ProposalHistoryView proposals={[]} isProvider={true} />);
    expect(screen.getByText(t.serviceProposals.jobs.subtitle(true))).toBeInTheDocument();
    for (const tab of ["Propuestas", "Agenda", "Por cerrar", "Historial"]) {
      expect(screen.getByRole("tab", { name: new RegExp(`^${tab}`) })).toBeInTheDocument();
    }
  });

  it("renders the empty state when there are no proposals at all", () => {
    render(<ProposalHistoryView proposals={[]} isProvider={true} />);
    expect(screen.getByText("No tenés propuestas de servicio")).toBeInTheDocument();
  });

  it("keeps proposals waiting for an answer in Propuestas", () => {
    render(<ProposalHistoryView proposals={mockProposals} isProvider={true} />);
    fireEvent.click(screen.getByRole("tab", { name: /^Propuestas/ }));
    expect(screen.getByText("Juan Gómez")).toBeInTheDocument();
    expect(screen.queryByText("Ana Pérez")).not.toBeInTheDocument();
  });

  it("moves an accepted job whose date passed to Por cerrar", () => {
    render(<ProposalHistoryView proposals={mockProposals} isProvider={true} />);
    fireEvent.click(screen.getByRole("tab", { name: /^Por cerrar/ }));
    expect(screen.queryByText("Juan Gómez")).not.toBeInTheDocument();
    expect(screen.getByText("Ana Pérez")).toBeInTheDocument();
  });

  it("opens the proposal detail when choosing a row", async () => {
    render(<ProposalHistoryView proposals={mockProposals} isProvider={false} />);
    await waitForJobsLoaded();
    fireEvent.click(screen.getByRole("button", { name: "Ver detalles de propuesta de Juan Gómez" }));

    const modal = screen.getByTestId("service-proposal-detail-modal");
    expect(within(modal).getByRole("button", { name: /ver conversación/i })).toBeInTheDocument();
  });

  it("updates proposals list when realtime notification arrives", async () => {
    let capturedCallback: ResourceListener | undefined;
    vi.spyOn(NotificationContextModule, "useResourceUpdate").mockImplementation(
      (type, _id, cb: ResourceListener) => {
        if (type === "service_proposal") capturedCallback = cb;
      }
    );

    const updatedProposals = [
      ...mockProposals,
      {
        id: 3,
        conversationId: 4,
        amountCents: 3000000,
        scheduledOn: "2026-07-07T10:00:00-03:00",
        description: "Nueva propuesta en vivo",
        estimatedDurationMinutes: 120,
        status: "pending" as const,
        createdOn: "2026-07-06T10:00:00-03:00",
        counterpart: { id: 3, role: "consumer" as const, name: "Mario", surname: "Rossi" },
      },
    ];

    vi.mocked(getServiceProposalsAction).mockResolvedValue(updatedProposals);

    render(<ProposalHistoryView proposals={mockProposals} isProvider={false} />);
    expect(screen.queryByText("Mario Rossi")).not.toBeInTheDocument();

    await act(async () => {
      await capturedCallback?.({
        id: 10,
        userId: 1,
        type: "service_proposal_received",
        resourceType: "service_proposal",
        resourceId: 3,
        createdAt: "2026-07-06T10:00:00-03:00",
      });
    });

    expect(screen.getByText("Mario Rossi")).toBeInTheDocument();
  });

  it("updates the open proposal detail when realtime refresh returns a newer proposal", async () => {
    let capturedCallback: ResourceListener | undefined;
    vi.spyOn(NotificationContextModule, "useResourceUpdate").mockImplementation(
      (type, _id, cb: ResourceListener) => {
        if (type === "service_proposal") capturedCallback = cb;
      }
    );
    const updatedProposals = [
      { ...mockProposals[0], description: "Reparación con presupuesto actualizado" },
      mockProposals[1],
    ];
    vi.mocked(getServiceProposalsAction).mockResolvedValueOnce(updatedProposals);

    const user = userEvent.setup();
    render(<ProposalHistoryView proposals={mockProposals} isProvider={false} />);
    await waitForJobsLoaded();
    await user.click(screen.getByRole("button", { name: /^Ver detalles de propuesta/ }));

    const modal = within(screen.getByTestId("service-proposal-detail-modal"));
    expect(modal.getByText("Reparación")).toBeInTheDocument();

    await act(async () => {
      capturedCallback?.({
        id: 12,
        userId: 1,
        type: "service_proposal_received",
        resourceType: "service_proposal",
        resourceId: 1,
        createdAt: "2026-07-06T10:00:00-03:00",
      });
    });

    expect(await modal.findByText("Reparación con presupuesto actualizado")).toBeInTheDocument();
    expect(modal.queryByText("Reparación")).not.toBeInTheDocument();
  });

  it("keeps only the newest proposal refresh when responses arrive out of order", async () => {
    let capturedCallback: ResourceListener | undefined;
    vi.spyOn(NotificationContextModule, "useResourceUpdate").mockImplementation(
      (type, _id, cb: ResourceListener) => {
        if (type === "service_proposal") capturedCallback = cb;
      }
    );

    const olderProposals = [
      { ...mockProposals[0], description: "Respuesta anterior" },
      mockProposals[1],
    ];
    const latestProposals = [
      { ...mockProposals[0], description: "Respuesta más reciente" },
      mockProposals[1],
    ];
    let resolveOlder!: (proposals: Awaited<ReturnType<typeof getServiceProposalsAction>>) => void;
    let resolveLatest!: (proposals: Awaited<ReturnType<typeof getServiceProposalsAction>>) => void;
    const olderRefresh = new Promise<Awaited<ReturnType<typeof getServiceProposalsAction>>>((resolve) => {
      resolveOlder = resolve;
    });
    const latestRefresh = new Promise<Awaited<ReturnType<typeof getServiceProposalsAction>>>((resolve) => {
      resolveLatest = resolve;
    });
    vi.mocked(getServiceProposalsAction)
      .mockReturnValueOnce(olderRefresh)
      .mockReturnValueOnce(latestRefresh);
    vi.mocked(getServiceProposalsAction).mockClear();

    render(<ProposalHistoryView proposals={mockProposals} isProvider={false} />);
    await waitForJobsLoaded();
    act(() => {
      capturedCallback?.({
        id: 13,
        userId: 1,
        type: "service_proposal_received",
        resourceType: "service_proposal",
        resourceId: 1,
        createdAt: "2026-07-06T10:00:00-03:00",
      });
      capturedCallback?.({
        id: 14,
        userId: 1,
        type: "service_proposal_accepted",
        resourceType: "service_proposal",
        resourceId: 1,
        createdAt: "2026-07-06T10:00:00-03:00",
      });
    });
    await waitFor(() => expect(getServiceProposalsAction).toHaveBeenCalledTimes(2));

    await act(async () => {
      resolveLatest(latestProposals);
      await latestRefresh;
    });
    expect(await screen.findByText("Respuesta más reciente")).toBeInTheDocument();

    await act(async () => {
      resolveOlder(olderProposals);
      await olderRefresh;
    });
    expect(screen.getByText("Respuesta más reciente")).toBeInTheDocument();
    expect(screen.queryByText("Respuesta anterior")).not.toBeInTheDocument();
  });

  it("preserves visible proposals and offers retry when refresh fails", async () => {
    let capturedCallback: ResourceListener | undefined;
    vi.spyOn(NotificationContextModule, "useResourceUpdate").mockImplementation(
      (type, _id, cb: ResourceListener) => {
        if (type === "service_proposal") capturedCallback = cb;
      }
    );

    const refreshedProposals = [
      ...mockProposals,
      {
        id: 3,
        conversationId: 4,
        amountCents: 3000000,
        scheduledOn: "2026-07-07T10:00:00-03:00",
        description: "Nueva propuesta recuperada",
        estimatedDurationMinutes: 120,
        status: "pending" as const,
        createdOn: "2026-07-06T10:00:00-03:00",
        counterpart: { id: 3, role: "consumer" as const, name: "Mario", surname: "Rossi" },
      },
    ];
    vi.mocked(getServiceProposalsAction)
      .mockRejectedValueOnce(new Error("Network failed"))
      .mockResolvedValueOnce(refreshedProposals);

    render(<ProposalHistoryView proposals={mockProposals} isProvider={false} />);
    await waitForJobsLoaded();
    expect(screen.getByText("Juan Gómez")).toBeInTheDocument();

    await act(async () => {
      await capturedCallback?.({
        id: 11,
        userId: 1,
        type: "service_proposal_received",
        resourceType: "service_proposal",
        resourceId: 99,
        createdAt: "2026-07-06T10:00:00-03:00",
      });
    });

    // Data remains visible!
    expect(screen.getByText("Juan Gómez")).toBeInTheDocument();
    // Error banner appears with retry button
    expect(screen.getByTestId("proposal-refresh-error")).toBeInTheDocument();
    expect(screen.getByText(t.notifications.refreshError.message)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t.notifications.refreshError.retry })).toBeInTheDocument();

    await userEvent.setup().click(screen.getByRole("button", { name: t.notifications.refreshError.retry }));
    expect(await screen.findByText("Mario Rossi")).toBeInTheDocument();
    expect(screen.queryByTestId("proposal-refresh-error")).not.toBeInTheDocument();
  });
  describe("job tracking", () => {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const job = (id: number, name: string, offsetDays: number, description = "Trabajo", status: "accepted" | "pending" | "rejected" = "accepted") => ({
      ...mockProposals[1],
      id,
      conversationId: id,
      status,
      description,
      scheduledOn: new Date(now + offsetDays * day).toISOString(),
      createdOn: new Date(now - 30 * day + id * 1000).toISOString(),
      counterpart: { id: id + 100, role: "consumer" as const, name, surname: "Test" },
    });
    const workOrder = (proposalId: number, status: "scheduled" | "awaiting_payment" | "paid", offsetDays: number) => ({
      id: proposalId + 1000,
      serviceProposalId: proposalId,
      status,
      amountCents: 2000000,
      scheduledOn: new Date(now + offsetDays * day).toISOString(),
      description: "Trabajo",
      acceptedOn: new Date(now - 10 * day).toISOString(),
    });
    const jobs = [
      job(10, "Próximo", 10, "Recarga de gas"),
      job(11, "Atrasado", -1, "Cambio de enchufe"),
      job(12, "Cobrar", -5),
      job(13, "Pagado", -9),
      job(14, "Esperando", 6, "Instalación de termotanque", "pending"),
      job(15, "Rechazo", 4, "Pintura", "rejected"),
    ];

    beforeEach(() => {
      vi.mocked(listMyWorkOrdersAction).mockResolvedValue({
        ok: true,
        workOrders: [
          workOrder(10, "scheduled", 10),
          workOrder(11, "scheduled", -1),
          workOrder(12, "awaiting_payment", -5),
          workOrder(13, "paid", -9),
        ],
      });
    });

    const openTab = (name: string) => fireEvent.click(screen.getByRole("tab", { name: new RegExp(`^${name}`) }));
    const rowNames = () => screen.queryAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
    const sectionNames = (title: string) =>
      within(screen.getByRole("region", { name: new RegExp(`^${title}`) }))
        .getAllByRole("heading", { level: 3 })
        .map((heading) => heading.textContent);

    it("opens an accepted job as its job card and a pending proposal as a proposal", async () => {
      render(<ProposalHistoryView proposals={jobs} isProvider={true} />);
      await screen.findByTestId("tab-pending-to_close");

      openTab("Agenda");
      fireEvent.click(screen.getByRole("button", { name: /^Ver detalles de propuesta de Próximo/ }));
      expect(await screen.findByTestId("work-order-detail-modal")).toBeInTheDocument();
      expect(screen.getByRole("dialog", { name: "Trabajo con Próximo" })).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));

      openTab("Propuestas");
      fireEvent.click(screen.getByRole("button", { name: /^Ver detalles de propuesta de Esperando/ }));
      expect(await screen.findByTestId("service-proposal-detail-modal")).toBeInTheDocument();
    });

    it("opens the job card straight on the report step from the row and goes back to the job", async () => {
      const user = userEvent.setup();
      render(<ProposalHistoryView proposals={jobs} isProvider={true} />);
      await screen.findByTestId("tab-pending-to_close");
      const late = within(screen.getByRole("region", { name: /^Para informar/ }));

      await user.click(late.getByRole("button", { name: t.workOrderCompletion.informCompletionButton }));

      expect(screen.getAllByRole("dialog")).toHaveLength(1);
      expect(screen.getByRole("dialog", { name: t.workOrderCompletion.modalTitle })).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Volver a Trabajo con Atrasado" }));
      expect(screen.getByRole("dialog", { name: "Trabajo con Atrasado" })).toBeInTheDocument();
    });

    it("opens on Por cerrar and marks it when the provider has a job to report", async () => {
      render(<ProposalHistoryView proposals={jobs} isProvider={true} />);

      expect(await screen.findByTestId("tab-pending-to_close")).toHaveTextContent("1");
      expect(screen.getByRole("tab", { name: /^Por cerrar/ })).toHaveAttribute("aria-selected", "true");
      expect(sectionNames("Para informar")).toEqual(["Atrasado Test"]);
      expect(sectionNames("Esperando el pago del cliente")).toEqual(["Cobrar Test"]);
    });

    it("lays out each tab by what the job needs", async () => {
      render(<ProposalHistoryView proposals={jobs} isProvider={true} />);
      await screen.findByTestId("tab-pending-to_close");

      openTab("Agenda");
      expect(sectionNames("Más adelante")).toEqual(["Próximo Test"]);
      openTab("Propuestas");
      expect(rowNames()).toEqual(["Esperando Test"]);
      openTab("Historial");
      expect(rowNames()).toEqual(["Rechazo Test", "Pagado Test"]);
      expect(screen.getByText("Cobrado")).toBeInTheDocument();
      expect(screen.getByText("Rechazada")).toBeInTheDocument();
    });

    it("names where each job stands without a separate progress bar", async () => {
      render(<ProposalHistoryView proposals={jobs} isProvider={true} />);
      await screen.findByTestId("tab-pending-to_close");

      expect(screen.getAllByTestId("job-stage").map((badge) => badge.textContent)).toEqual(["Para informar", "Esperando pago"]);
      expect(screen.queryByRole("img", { name: /^Paso / })).not.toBeInTheDocument();
    });

    it("searches across every tab", async () => {
      render(<ProposalHistoryView proposals={jobs} isProvider={true} />);
      await screen.findByTestId("tab-pending-to_close");
      await userEvent.setup().type(screen.getByRole("searchbox", { name: "Buscar" }), "gas");

      openTab("Agenda");
      expect(rowNames()).toEqual(["Próximo Test"]);
      openTab("Por cerrar");
      expect(screen.getByText(t.serviceProposals.jobs.noResults("gas"))).toBeInTheDocument();
    });

    it("shows the last three months of history and reveals earlier ones on request", async () => {
      const user = userEvent.setup();
      const oldJobs = [-10, -45, -80, -115, -150].map((offset, index) =>
        job(40 + index, `Mes${index + 1}`, offset, "Trabajo", "rejected"),
      );
      render(<ProposalHistoryView proposals={oldJobs} isProvider={true} />);

      openTab("Historial");
      expect(rowNames()).toEqual(["Mes1 Test", "Mes2 Test", "Mes3 Test"]);

      await user.click(screen.getByRole("button", { name: "Ver meses anteriores" }));

      expect(rowNames()).toEqual(["Mes1 Test", "Mes2 Test", "Mes3 Test", "Mes4 Test", "Mes5 Test"]);
      expect(screen.queryByRole("button", { name: "Ver meses anteriores" })).not.toBeInTheDocument();
      expect(screen.getAllByRole("heading", { level: 2 })[3]).toHaveFocus();

      openTab("Agenda");
      openTab("Historial");
      expect(rowNames()).toHaveLength(3);

      await user.type(screen.getByRole("searchbox", { name: "Buscar" }), "Mes5");
      expect(rowNames()).toEqual(["Mes5 Test"]);
      expect(screen.queryByRole("button", { name: "Ver meses anteriores" })).not.toBeInTheDocument();
    });

    it("flags jobs with an open claim", async () => {
      vi.mocked(listClaimsAction).mockImplementation(async (criteria) => ({
        ok: true,
        data: {
          items:
            criteria?.status === "open"
              ? [{ id: 1, operationId: "op", reference: { kind: "work_order", id: 1012 }, status: "open", createdOn: "", reason: "damage", reviewStartedOn: null, closedOn: null }]
              : [],
          page: 1,
          limit: 100,
          total: 0,
        },
      }) as Awaited<ReturnType<typeof listClaimsAction>>);
      render(<ProposalHistoryView proposals={jobs} isProvider={true} />);

      expect(await screen.findByTestId("job-open-claim")).toHaveTextContent(t.serviceProposals.jobs.openClaim);
    });

    it("lets the provider report a finished job from its row", async () => {
      render(<ProposalHistoryView proposals={jobs} isProvider={true} />);

      const reportButtons = await screen.findAllByRole("button", { name: t.serviceProposals.jobs.actions.reportCompletion });
      expect(reportButtons).toHaveLength(1);
      fireEvent.click(reportButtons[0]);
      expect(await screen.findByTestId("report-work-completion-modal")).toBeInTheDocument();
    });

    it("asks the consumer to pay the balance and the pending deposits", async () => {
      const consumerJobs = jobs.map((entry) => ({ ...entry, counterpart: { ...entry.counterpart, role: "provider" as const } }));
      render(<ProposalHistoryView proposals={consumerJobs} isProvider={false} />);

      expect(await screen.findByRole("button", { name: t.serviceProposals.jobs.actions.payBalance })).toBeInTheDocument();
      expect(screen.getByTestId("tab-pending-proposals")).toHaveTextContent("1");
      openTab("Propuestas");
      fireEvent.click(screen.getByRole("button", { name: t.serviceProposals.jobs.actions.payDeposit }));
      expect(screen.getByTestId("service-proposal-detail-modal")).toBeInTheDocument();
    });
  });
});
