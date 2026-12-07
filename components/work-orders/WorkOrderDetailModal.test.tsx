import { render, screen, waitFor, within, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { WorkOrderDetailModal } from "./WorkOrderDetailModal";
import { ROUTES } from "@/lib/routes";
import * as NotificationContextModule from "@/infrastructure/notifications/NotificationContext";
import type { ResourceListener } from "@/infrastructure/notifications/NotificationContext";
import {
  getWorkOrderDetailAction,
  createWorkOrderReviewAction,
  reportWorkOrderReviewAction,
} from "@/app/work-orders/actions";
import { getConversationJobRequestAction } from "@/app/job-requests/actions";
import { listClaimsAction } from "@/app/claims/actions";


vi.mock("@/app/job-requests/actions", () => ({
  getConversationJobRequestAction: vi.fn(),
}));

vi.mock("@/app/claims/actions", () => ({
  listClaimsAction: vi.fn().mockResolvedValue({ ok: true, data: { items: [], page: 1, limit: 100, total: 0 } }),
}));

vi.mock("@/app/work-orders/actions", () => ({
  getWorkOrderDetailAction: vi.fn(),
  createServiceBalanceCheckoutAction: vi.fn(),
  createWorkOrderReviewAction: vi.fn(),
  reportWorkOrderReviewAction: vi.fn(),
}));


describe("WorkOrderDetailModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    { isConsumer: true, profileHref: ROUTES.consumer.profile },
    { isConsumer: false, profileHref: ROUTES.provider.profile },
  ])("links a disconnected participant to their own profile ($isConsumer)", ({ isConsumer, profileHref }) => {
    vi.mocked(getWorkOrderDetailAction).mockReturnValue(new Promise(() => {}));
    render(<WorkOrderDetailModal
      open onClose={vi.fn()} workOrderId={10} isConsumer={isConsumer}
      calendarConnection={{ state: "ready", status: "disconnected" }}
    />);

    expect(screen.getByRole("link", { name: "Mi perfil" })).toHaveAttribute("href", profileHref);
    expect(screen.queryByText("Google Calendar vinculado")).not.toBeInTheDocument();
    expect(screen.getByTestId("work-order-detail-loading")).toBeInTheDocument();
  });

  it("should render contractual details and status badge", async () => {
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
      ok: true,
      detail: {
        id: 10,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "scheduled",
        amountCents: 1500000,
        scheduledOn: "2026-08-20T10:00:00Z",
        description: "Reparación de cañería en cocina",
        estimatedDurationMinutes: 120,
        acceptedOn: "2026-08-05T10:00:00Z",
      },
    });

    render(
      <WorkOrderDetailModal
        open={true}
        onClose={vi.fn()}
        workOrderId={10}
        initialAmountCents={1500000}
        initialScheduledOn="2026-08-20T10:00:00Z"
        initialDescription="Reparación de cañería en cocina"
        initialEstimatedDurationMinutes={120}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId("work-order-detail-modal")).toBeInTheDocument();
      expect(screen.getByText("Esperando finalización")).toBeInTheDocument();
      expect(screen.getByText("Reparación de cañería en cocina")).toBeInTheDocument();
      expect(screen.getByText("$ 15.000,00")).toBeInTheDocument();
      expect(screen.getByTestId("work-order-duration-info")).toHaveTextContent("Dura aproximadamente 2 h");
    });
  });

  it("should fetch and update detail when opened with workOrderId", async () => {
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
      ok: true,
      detail: {
        id: 10,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "scheduled",
        amountCents: 2000000,
        scheduledOn: "2026-08-25T10:00:00Z",
        description: "Instalación de grifería completa",
        acceptedOn: "2026-08-05T10:00:00Z",
      },
    });

    render(
      <WorkOrderDetailModal
        open={true}
        onClose={vi.fn()}
        workOrderId={10}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Instalación de grifería completa")).toBeInTheDocument();
      expect(screen.getByText("$ 20.000,00")).toBeInTheDocument();
    });
  });

  it("should call onClose when clicking close button", async () => {
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
      ok: true,
      detail: {
        id: 10,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "scheduled",
        amountCents: 1500000,
        scheduledOn: "2026-08-20T10:00:00Z",
        description: "Reparación de cañería en cocina",
        acceptedOn: "2026-08-05T10:00:00Z",
      },
    });

    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <WorkOrderDetailModal
        open={true}
        onClose={handleClose}
        workOrderId={10}
      />
    );

    const closeBtn = screen.getByRole("button", { name: "Cerrar" });
    await user.click(closeBtn);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("should render completion evidence section when completionReport is present", async () => {
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
      ok: true,
      detail: {
        id: 10,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "awaiting_payment",
        amountCents: 1500000,
        scheduledOn: "2026-08-20T10:00:00Z",
        description: "Reparación de cañería en cocina",
        acceptedOn: "2026-08-05T10:00:00Z",
        completionReport: {
          id: 1,
          description: "Trabajo finalizado correctamente y verificado.",
          reportedOn: "2026-08-20T12:00:00Z",
          images: [
            {
              fileId: "file-01",
              originalName: "evidencia_1.jpg",
              url: "https://placehold.co/600x400/png?text=Evidencia+1",
            },
          ],
        },
      },
    });

    render(
      <WorkOrderDetailModal
        open={true}
        onClose={vi.fn()}
        workOrderId={10}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId("completion-evidence-section")).toBeInTheDocument();
      expect(screen.getByText("Trabajo terminado")).toBeInTheDocument();
      expect(
        screen.getByText("Trabajo finalizado correctamente y verificado.")
      ).toBeInTheDocument();
      expect(screen.getByText("Saldo a pagar")).toBeInTheDocument();
    });
  });

  it.each([
    { isConsumer: true, paysBalance: true },
    { isConsumer: false, paysBalance: false },
  ])("only lets the client review the finished work and pay the balance ($isConsumer)", async ({ isConsumer, paysBalance }) => {
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
      ok: true,
      detail: {
        id: 10,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "awaiting_payment",
        amountCents: 1500000,
        scheduledOn: "2026-08-20T10:00:00Z",
        description: "Reparación de cañería en cocina",
        acceptedOn: "2026-08-05T10:00:00Z",
        completionReport: {
          id: 1,
          description: "Cañería reparada",
          reportedOn: "2026-08-20T12:00:00Z",
          images: [],
        },
      },
    });

    render(<WorkOrderDetailModal open onClose={vi.fn()} workOrderId={10} isConsumer={isConsumer} />);

    await screen.findByText(isConsumer ? "Saldo a pagar" : "Esperando pago");
    expect(Boolean(screen.queryByRole("button", { name: "Pagar saldo del servicio" }))).toBe(paysBalance);
    expect(screen.getByTestId("completion-evidence-section").hasAttribute("open")).toBe(paysBalance);
  });

  it("points to the open claim instead of offering a new one", async () => {
    vi.mocked(listClaimsAction).mockResolvedValueOnce({
      ok: true,
      data: {
        items: [{ id: 5, operationId: "op-5", reference: { kind: "work_order", id: 10 }, status: "open", createdOn: "2026-08-21T10:00:00Z", reason: "non_compliance", reviewStartedOn: null, closedOn: null }],
        page: 1,
        limit: 100,
        total: 1,
      },
    });
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
      ok: true,
      detail: {
        id: 10,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "scheduled",
        amountCents: 1500000,
        scheduledOn: "2026-08-20T10:00:00Z",
        description: "Reparación de cañería en cocina",
        acceptedOn: "2026-08-05T10:00:00Z",
      },
    });

    render(<WorkOrderDetailModal open onClose={vi.fn()} workOrderId={10} isConsumer={false} />);

    expect(await screen.findByRole("link", { name: "Ver reclamo" })).toHaveAttribute("href", `${ROUTES.provider.claims}?claim=5`);
    expect(screen.getByTestId("work-order-open-claim")).toHaveTextContent("Hay un reclamo abierto sobre este trabajo.");
    expect(screen.queryByRole("link", { name: "Tengo un problema con este trabajo" })).not.toBeInTheDocument();
  });

  it("should render paid status badge and payment date when order is paid", async () => {
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
      ok: true,
      detail: {
        id: 10,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "paid",
        amountCents: 1500000,
        scheduledOn: "2026-08-20T10:00:00Z",
        description: "Reparación de cañería en cocina",
        acceptedOn: "2026-08-05T10:00:00Z",
        paidOn: "2026-08-21T14:30:00Z",
        completionReport: {
          id: 1,
          description: "Trabajo terminado",
          reportedOn: "2026-08-20T12:00:00Z",
          images: [],
        },
      },
    });

    render(
      <WorkOrderDetailModal
        open={true}
        onClose={vi.fn()}
        workOrderId={10}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Pagado")).toBeInTheDocument();
      expect(screen.getByTestId("work-order-paid-info")).toBeInTheDocument();
      expect(screen.getByTestId("work-order-paid-info")).toHaveTextContent("Pagado el viernes 21 de agosto");
    });
  });

  it("should render loading indicator while fetching detail", () => {
    vi.mocked(getWorkOrderDetailAction).mockReturnValue(new Promise(() => {}));

    render(
      <WorkOrderDetailModal
        open={true}
        onClose={vi.fn()}
        workOrderId={10}
        calendarConnection={{ state: "ready", status: "connected" }}
      />
    );

    expect(screen.getByTestId("work-order-detail-loading")).toBeInTheDocument();
    expect(screen.getByText("Cargando detalle...")).toBeInTheDocument();
    expect(screen.getByText("Google Calendar vinculado")).toBeInTheDocument();
  });

  it("should render error message when fetching detail fails", async () => {
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
      ok: false,
      status: 500,
    });

    render(
      <WorkOrderDetailModal
        open={true}
        onClose={vi.fn()}
        workOrderId={10}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId("work-order-detail-error")).toBeInTheDocument();
      expect(
        screen.getByText(
          "No se pudo cargar el detalle de la orden. Probá de nuevo."
        )
      ).toBeInTheDocument();
    });
  });

  it("should render review and rating section when review is present", async () => {
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
      ok: true,
      detail: {
        id: 10,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "paid",
        amountCents: 1500000,
        scheduledOn: "2026-08-20T10:00:00Z",
        description: "Reparación de cañería en cocina",
        acceptedOn: "2026-08-05T10:00:00Z",
        paidOn: "2026-08-21T14:30:00Z",
        review: {
          rating: 5,
          comment: "Excelente trabajo realizado.",
          createdOn: "2026-08-21T15:00:00Z",
        },
      },
    });

    render(
      <WorkOrderDetailModal
        open={true}
        onClose={vi.fn()}
        workOrderId={10}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId("work-order-review-section")).toBeInTheDocument();
      expect(screen.getByText("Calificación del servicio")).toBeInTheDocument();
      expect(screen.getByText("“Excelente trabajo realizado.”")).toBeInTheDocument();
      expect(screen.getAllByTestId("star-filled")).toHaveLength(5);
    });
  });

  it("should show 'Calificar servicio' button when order is paid, user is consumer and no review exists", async () => {
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
      ok: true,
      detail: {
        id: 10,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "paid",
        amountCents: 1500000,
        scheduledOn: "2026-08-20T10:00:00Z",
        description: "Reparación de cañería",
        acceptedOn: "2026-08-05T10:00:00Z",
        paidOn: "2026-08-21T14:30:00Z",
      },
    });

    render(
      <WorkOrderDetailModal
        open={true}
        onClose={vi.fn()}
        workOrderId={10}
        isConsumer={true}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId("open-review-button")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Calificar servicio" })).toBeInTheDocument();
    });
  });

  it("should not show 'Calificar servicio' button when user is provider", async () => {
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
      ok: true,
      detail: {
        id: 10,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "paid",
        amountCents: 1500000,
        scheduledOn: "2026-08-20T10:00:00Z",
        description: "Reparación de cañería",
        acceptedOn: "2026-08-05T10:00:00Z",
        paidOn: "2026-08-21T14:30:00Z",
      },
    });

    render(
      <WorkOrderDetailModal
        open={true}
        onClose={vi.fn()}
        workOrderId={10}
        isConsumer={false}
      />
    );

    await waitFor(() => {
      expect(screen.queryByTestId("open-review-button")).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Calificar servicio" })).not.toBeInTheDocument();
    });
  });

  const paidOrderWithReview = (id: number) => ({
    ok: true as const,
    detail: {
      id,
      serviceProposalId: 42,
      consumerId: 10,
      providerId: 1,
      status: "paid" as const,
      amountCents: 1500000,
      scheduledOn: "2026-08-20T10:00:00Z",
      description: "Reparación de cañería en cocina",
      acceptedOn: "2026-08-05T10:00:00Z",
      review: { rating: 4, comment: "La reseña original se conserva." },
    },
  });

  it("lets a provider report a visible review as a step of the same window", async () => {
    const user = userEvent.setup();
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue(paidOrderWithReview(110));
    vi.mocked(reportWorkOrderReviewAction).mockResolvedValue({
      ok: true,
      receipt: { id: 71, status: "pending" },
    });

    render(<WorkOrderDetailModal open onClose={vi.fn()} workOrderId={110} isConsumer={false} />);

    await user.click(await screen.findByRole("button", { name: "Pedí que revisemos esta reseña" }));
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    const step = screen.getByRole("dialog", { name: "Pedir revisión de la reseña" });
    await user.selectOptions(within(step).getByRole("combobox", { name: "Motivo" }), "personal_data");
    await user.type(
      within(step).getByRole("textbox", { name: "Explicación (opcional)" }),
      "Publica mi teléfono sin autorización."
    );
    await user.click(within(step).getByRole("button", { name: "Enviar reporte" }));

    expect(reportWorkOrderReviewAction).toHaveBeenCalledWith(110, {
      category: "personal_data",
      explanation: "Publica mi teléfono sin autorización.",
    });
    expect(await screen.findByTestId("work-order-step-notice")).toHaveTextContent(
      "Reporte recibido para revisión."
    );
    expect(screen.getByRole("dialog", { name: "Orden de trabajo" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Pedí que revisemos esta reseña" })).not.toBeInTheDocument();
    expect(screen.getByText("“La reseña original se conserva.”")).toBeInTheDocument();
    expect(screen.getAllByTestId("star-filled")).toHaveLength(4);
    await waitFor(() => {
      expect(screen.getByTestId("work-order-detail-modal")).toHaveFocus();
    });
  });

  it("hides the report action after the server says the review was already reported", async () => {
    const user = userEvent.setup();
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue(paidOrderWithReview(111));
    vi.mocked(reportWorkOrderReviewAction).mockResolvedValue({ ok: false, status: 409 });

    render(<WorkOrderDetailModal open onClose={vi.fn()} workOrderId={111} isConsumer={false} />);

    await user.click(await screen.findByRole("button", { name: "Pedí que revisemos esta reseña" }));
    const step = screen.getByTestId("report-review-modal");
    await user.selectOptions(within(step).getByRole("combobox", { name: "Motivo" }), "spam_advertising");
    await user.click(within(step).getByRole("button", { name: "Enviar reporte" }));

    expect(await within(step).findByRole("alert")).toHaveTextContent(
      "La reseña ya fue reportada y no se puede enviar otro reporte."
    );
    await user.click(screen.getByRole("button", { name: "Volver a Orden de trabajo" }));

    expect(screen.queryByTestId("work-order-step-notice")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Pedí que revisemos esta reseña" })).not.toBeInTheDocument();
    expect(screen.getByText("“La reseña original se conserva.”")).toBeInTheDocument();
  });

  it("goes back to the job without reporting when the step is cancelled", async () => {
    const user = userEvent.setup();
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue(paidOrderWithReview(112));

    render(<WorkOrderDetailModal open onClose={vi.fn()} workOrderId={112} isConsumer={false} />);

    await user.click(await screen.findByRole("button", { name: "Pedí que revisemos esta reseña" }));
    const step = screen.getByTestId("report-review-modal");
    await user.selectOptions(within(step).getByRole("combobox", { name: "Motivo" }), "personal_data");
    await user.click(within(step).getByRole("button", { name: "Cancelar" }));

    expect(reportWorkOrderReviewAction).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "Orden de trabajo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pedí que revisemos esta reseña" })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId("work-order-detail-modal")).toHaveFocus();
    });
  });

  it("goes back to the job on Escape while a report is still being sent", async () => {
    const user = userEvent.setup();
    let resolveReport: ((result: { ok: true; receipt: { id: number; status: "pending" } }) => void) | undefined;
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue(paidOrderWithReview(113));
    vi.mocked(reportWorkOrderReviewAction).mockReturnValue(
      new Promise((resolve) => {
        resolveReport = resolve;
      })
    );
    const onClose = vi.fn();

    render(<WorkOrderDetailModal open onClose={onClose} workOrderId={113} isConsumer={false} />);

    await user.click(await screen.findByRole("button", { name: "Pedí que revisemos esta reseña" }));
    const step = screen.getByTestId("report-review-modal");
    await user.selectOptions(within(step).getByRole("combobox", { name: "Motivo" }), "personal_data");
    await user.click(within(step).getByRole("button", { name: "Enviar reporte" }));
    expect(reportWorkOrderReviewAction).toHaveBeenCalledTimes(1);

    await user.keyboard("{Escape}");

    expect(onClose).not.toHaveBeenCalled();
    const pendingButton = await screen.findByRole("button", { name: "Enviando reporte..." });
    expect(pendingButton).toBeDisabled();
    await user.click(pendingButton);
    expect(reportWorkOrderReviewAction).toHaveBeenCalledTimes(1);

    resolveReport?.({ ok: true, receipt: { id: 71, status: "pending" } });
    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Enviando reporte..." })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Pedí que revisemos esta reseña" })).not.toBeInTheDocument();
    });
  });

  it("does not apply a report response to a different order", async () => {
    const user = userEvent.setup();
    let resolveReport: ((result: { ok: true; receipt: { id: number; status: "pending" } }) => void) | undefined;
    const pendingReport = new Promise<{ ok: true; receipt: { id: number; status: "pending" } }>(
      (resolve) => {
        resolveReport = resolve;
      }
    );
    vi.mocked(getWorkOrderDetailAction).mockImplementation(async (id) => ({
      ok: true,
      detail: {
        id,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "paid",
        amountCents: 1500000,
        scheduledOn: "2026-08-20T10:00:00Z",
        description: "Reparación de cañería en cocina",
        acceptedOn: "2026-08-05T10:00:00Z",
        review: { rating: 4, comment: "Reseña visible" },
      },
    }));
    vi.mocked(reportWorkOrderReviewAction).mockReturnValue(pendingReport);

    const onClose = vi.fn();
    const { rerender } = render(
      <WorkOrderDetailModal open onClose={onClose} workOrderId={114} isConsumer={false} />
    );

    await user.click(await screen.findByRole("button", { name: "Pedí que revisemos esta reseña" }));
    const modal = screen.getByTestId("report-review-modal");
    await user.selectOptions(within(modal).getByRole("combobox", { name: "Motivo" }), "spam_advertising");
    await user.click(within(modal).getByRole("button", { name: "Enviar reporte" }));

    rerender(
      <WorkOrderDetailModal open onClose={onClose} workOrderId={115} isConsumer={false} />
    );
    await waitFor(() => expect(getWorkOrderDetailAction).toHaveBeenLastCalledWith(115));
    expect(await screen.findByRole("button", { name: "Pedí que revisemos esta reseña" })).toBeInTheDocument();

    resolveReport?.({ ok: true, receipt: { id: 71, status: "pending" } });
    expect(await screen.findByRole("button", { name: "Pedí que revisemos esta reseña" })).toBeInTheDocument();
  });

  it("returns to the job of a different order opened while a step was showing", async () => {
    const user = userEvent.setup();
    vi.mocked(getWorkOrderDetailAction).mockImplementation(async (id) => ({
      ok: true,
      detail: {
        id,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "paid",
        amountCents: 1500000,
        scheduledOn: "2026-08-20T10:00:00Z",
        description: "Reparación de cañería en cocina",
        acceptedOn: "2026-08-05T10:00:00Z",
        ...(id === 116 ? { review: { rating: 4, comment: "Reseña visible" } } : {}),
      },
    }));

    const onClose = vi.fn();
    const { rerender } = render(
      <WorkOrderDetailModal open onClose={onClose} workOrderId={116} isConsumer={false} />
    );

    await user.click(await screen.findByRole("button", { name: "Pedí que revisemos esta reseña" }));
    rerender(<WorkOrderDetailModal open onClose={onClose} workOrderId={117} isConsumer={false} />);

    await waitFor(() => expect(getWorkOrderDetailAction).toHaveBeenLastCalledWith(117));
    await screen.findByText("Cobrado");
    expect(screen.queryByTestId("report-review-modal")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Orden de trabajo" })).toBeInTheDocument();
  });

  it("lets the consumer rate the job as a step and shows the review on the card", async () => {
    const user = userEvent.setup();
    vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
      ok: true,
      detail: {
        id: 10,
        serviceProposalId: 42,
        consumerId: 10,
        providerId: 1,
        status: "paid",
        amountCents: 1500000,
        scheduledOn: "2026-08-20T10:00:00Z",
        description: "Reparación de cañería",
        acceptedOn: "2026-08-05T10:00:00Z",
        paidOn: "2026-08-21T14:30:00Z",
      },
    });
    vi.mocked(createWorkOrderReviewAction).mockResolvedValue({
      ok: true,
      review: { rating: 5, comment: "Excelente servicio", createdOn: "2026-08-21T15:00:00Z" },
    });

    render(<WorkOrderDetailModal open onClose={vi.fn()} workOrderId={10} isConsumer counterpartName="Juan" />);

    await user.click(await screen.findByTestId("open-review-button"));
    expect(screen.getByRole("dialog", { name: "Calificar servicio" })).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "5 estrellas" }));
    await user.type(screen.getByTestId("review-comment-input"), "Excelente servicio");
    await user.click(screen.getByTestId("submit-review-button"));

    expect(createWorkOrderReviewAction).toHaveBeenCalledWith(10, { rating: 5, comment: "Excelente servicio" });
    expect(await screen.findByTestId("work-order-step-notice")).toHaveTextContent("Reseña registrada con éxito");
    expect(screen.getByRole("dialog", { name: "Trabajo con Juan" })).toBeInTheDocument();
    expect(screen.queryByTestId("open-review-button")).not.toBeInTheDocument();
    expect(screen.getByText("“Excelente servicio”")).toBeInTheDocument();
  });

  it("updates order detail when work_order realtime notification arrives", async () => {
    let capturedCallback: ResourceListener | undefined;
    vi.spyOn(NotificationContextModule, "useResourceUpdate").mockImplementation(
      (_type, _id, cb: ResourceListener) => {
        capturedCallback = cb;
      }
    );

    const initialOrder = {
      id: 15,
      serviceProposalId: 10,
      consumerId: 2,
      providerId: 5,
      status: "scheduled" as const,
      amountCents: 100000,
      scheduledOn: "2026-08-20T10:00:00Z",
      description: "Reparación pendiente",
      acceptedOn: "2026-08-19T10:00:00Z",
    };

    const completedOrder = {
      ...initialOrder,
      status: "awaiting_payment" as const,
      completionReport: {
        id: 1,
        description: "Trabajo terminado con éxito",
        reportedOn: "2026-08-20T12:00:00Z",
        images: [],
      },
    };

    vi.mocked(getWorkOrderDetailAction)
      .mockResolvedValueOnce({ ok: true, detail: initialOrder })
      .mockResolvedValueOnce({ ok: true, detail: completedOrder });

    render(<WorkOrderDetailModal open={true} workOrderId={15} onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText("Esperando finalización")).toBeInTheDocument();
    });

    await act(async () => {
      await capturedCallback?.({
        id: 200,
        userId: 1,
        type: "work_order_completion_reported",
        resourceType: "work_order",
        resourceId: 15,
        createdAt: "2026-07-06T10:00:00-03:00",
      });
    });

    await waitFor(() => {
      expect(screen.getByText("Saldo a pagar")).toBeInTheDocument();
    });
  });

  it("keeps the latest order refresh when responses arrive out of order", async () => {
    let capturedCallback: ResourceListener | undefined;
    vi.spyOn(NotificationContextModule, "useResourceUpdate").mockImplementation(
      (_type, _id, cb: ResourceListener) => {
        capturedCallback = cb;
      }
    );

    const initialOrder = {
      id: 15,
      serviceProposalId: 10,
      consumerId: 2,
      providerId: 5,
      status: "scheduled" as const,
      amountCents: 100000,
      scheduledOn: "2026-08-20T10:00:00Z",
      description: "Reparación pendiente",
      acceptedOn: "2026-08-19T10:00:00Z",
    };
    const olderOrder = { ...initialOrder, description: "Respuesta anterior" };
    const latestOrder = { ...initialOrder, description: "Respuesta más reciente" };

    let resolveOlder!: (result: Awaited<ReturnType<typeof getWorkOrderDetailAction>>) => void;
    let resolveLatest!: (result: Awaited<ReturnType<typeof getWorkOrderDetailAction>>) => void;
    const olderRefresh = new Promise<Awaited<ReturnType<typeof getWorkOrderDetailAction>>>((resolve) => {
      resolveOlder = resolve;
    });
    const latestRefresh = new Promise<Awaited<ReturnType<typeof getWorkOrderDetailAction>>>((resolve) => {
      resolveLatest = resolve;
    });

    vi.mocked(getWorkOrderDetailAction)
      .mockResolvedValueOnce({ ok: true, detail: initialOrder })
      .mockReturnValueOnce(olderRefresh)
      .mockReturnValueOnce(latestRefresh);

    render(<WorkOrderDetailModal open={true} workOrderId={15} onClose={() => {}} />);
    expect(await screen.findByText("Reparación pendiente")).toBeInTheDocument();

    act(() => {
      capturedCallback?.({
        id: 210,
        userId: 1,
        type: "work_order_completion_reported",
        resourceType: "work_order",
        resourceId: 15,
        createdAt: "2026-07-06T10:00:00-03:00",
      });
      capturedCallback?.({
        id: 211,
        userId: 1,
        type: "work_order_final_payment_approved",
        resourceType: "work_order",
        resourceId: 15,
        createdAt: "2026-07-06T10:00:00-03:00",
      });
    });
    await waitFor(() => expect(getWorkOrderDetailAction).toHaveBeenCalledTimes(3));

    await act(async () => {
      resolveLatest({ ok: true, detail: latestOrder });
      await latestRefresh;
    });
    expect(await screen.findByText("Respuesta más reciente")).toBeInTheDocument();

    await act(async () => {
      resolveOlder({ ok: true, detail: olderOrder });
      await olderRefresh;
    });

    expect(screen.getByText("Respuesta más reciente")).toBeInTheDocument();
    expect(screen.queryByText("Respuesta anterior")).not.toBeInTheDocument();
  });

  it("preserves visible order details and displays recovery retry when background refresh fails", async () => {
    let capturedCallback: ResourceListener | undefined;
    vi.spyOn(NotificationContextModule, "useResourceUpdate").mockImplementation(
      (_type, _id, cb: ResourceListener) => {
        capturedCallback = cb;
      }
    );

    const initialOrder = {
      id: 15,
      serviceProposalId: 10,
      consumerId: 2,
      providerId: 5,
      status: "scheduled" as const,
      amountCents: 100000,
      scheduledOn: "2026-08-20T10:00:00Z",
      description: "Reparación pendiente",
      acceptedOn: "2026-08-19T10:00:00Z",
    };

    const refreshedOrder = { ...initialOrder, status: "awaiting_payment" as const };
    vi.mocked(getWorkOrderDetailAction)
      .mockResolvedValueOnce({ ok: true, detail: initialOrder })
      .mockRejectedValueOnce(new Error("Network disconnect"))
      .mockResolvedValueOnce({ ok: true, detail: refreshedOrder });

    render(<WorkOrderDetailModal open={true} workOrderId={15} onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText("Esperando finalización")).toBeInTheDocument();
    });

    await act(async () => {
      await capturedCallback?.({
        id: 201,
        userId: 1,
        type: "work_order_completion_reported",
        resourceType: "work_order",
        resourceId: 15,
        createdAt: "2026-07-06T10:00:00-03:00",
      });
    });

    expect(screen.getByText("Esperando finalización")).toBeInTheDocument();
    expect(screen.getByTestId("work-order-refresh-error")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Saldo a pagar")).toBeInTheDocument();
    expect(screen.queryByTestId("work-order-refresh-error")).not.toBeInTheDocument();
    expect(screen.getByText("Reparación pendiente")).toBeInTheDocument();
  });

  describe("as a job card", () => {
    const scheduledJob = {
      id: 10,
      serviceProposalId: 42,
      consumerId: 10,
      providerId: 1,
      status: "scheduled" as const,
      amountCents: 6800000,
      scheduledOn: "2026-01-10T21:00:00Z",
      description: "Service de split con control de presión.",
      estimatedDurationMinutes: 120,
      acceptedOn: "2026-01-05T10:00:00Z",
    };

    beforeEach(() => {
      vi.mocked(getWorkOrderDetailAction).mockResolvedValue({ ok: true, detail: scheduledJob });
      vi.mocked(getConversationJobRequestAction).mockResolvedValue({
        ok: true,
        jobRequest: {
          id: 7,
          conversationId: 30,
          title: "Aire acondicionado split no enfría",
          description: "Tira aire a temperatura ambiente.",
          requester: { name: "Lucas", surname: "Pereyra" },
          images: [],
          serviceAddress: { street: "Avenida Corrientes", streetNumber: "4320", floor: "3", unit: "B" },
        },
      });
    });

    it("shows where the job takes place and what the consumer asked for", async () => {
      render(
        <WorkOrderDetailModal open onClose={vi.fn()} workOrderId={10} conversationId={30} isConsumer={false} counterpartName="Lucas" />
      );

      expect(await screen.findByText("Avenida Corrientes 4320, Piso 3, Depto. B")).toBeInTheDocument();
      expect(getConversationJobRequestAction).toHaveBeenCalledWith(30);
      expect(screen.getByRole("link", { name: /Abrir Avenida Corrientes 4320/ })).toHaveAttribute(
        "href",
        expect.stringContaining("google.com/maps/search"),
      );
      expect(screen.getByRole("dialog", { name: "Trabajo con Lucas" })).toBeInTheDocument();
    });

    it("keeps the original request folded under the agreed job until it is opened", async () => {
      const user = userEvent.setup();
      render(<WorkOrderDetailModal open onClose={vi.fn()} workOrderId={10} conversationId={30} isConsumer counterpartName="Juan" />);

      const request = await screen.findByTestId("job-request-origin");
      expect(screen.getByRole("heading", { name: "Trabajo acordado" })).toBeInTheDocument();
      expect(request).not.toHaveAttribute("open");

      await user.click(within(request).getByText("Pedido original"));

      expect(request).toHaveAttribute("open");
      expect(within(request).getByText("Tira aire a temperatura ambiente.")).toBeVisible();
    });

    it("opens straight on the report step when asked to and goes back to the job", async () => {
      const user = userEvent.setup();
      render(
        <WorkOrderDetailModal
          open onClose={vi.fn()} workOrderId={10} conversationId={30} isConsumer={false}
          counterpartName="Lucas" initialStep="report_completion"
        />
      );

      expect(screen.getByRole("dialog", { name: "Marcar trabajo como terminado" })).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Volver a Trabajo con Lucas" }));

      expect(screen.getByRole("dialog", { name: "Trabajo con Lucas" })).toBeInTheDocument();
      expect(await screen.findByRole("button", { name: "Informar finalización" })).toBeInTheDocument();
    });

    it("says so when the address cannot be loaded", async () => {
      vi.mocked(getConversationJobRequestAction).mockResolvedValue({ ok: false, status: 500 });

      render(<WorkOrderDetailModal open onClose={vi.fn()} workOrderId={10} conversationId={30} isConsumer={false} />);

      expect(await screen.findByText("No pudimos cargar la dirección.")).toBeInTheDocument();
    });

    it("lets the provider report a job whose date already passed", async () => {
      render(<WorkOrderDetailModal open onClose={vi.fn()} workOrderId={10} conversationId={30} isConsumer={false} />);

      expect(await screen.findByRole("button", { name: "Informar finalización" })).toBeInTheDocument();
    });

    it("does not ask the provider to report a job still ahead", async () => {
      vi.mocked(getWorkOrderDetailAction).mockResolvedValue({
        ok: true,
        detail: { ...scheduledJob, scheduledOn: "2999-01-10T21:00:00Z" },
      });

      render(<WorkOrderDetailModal open onClose={vi.fn()} workOrderId={10} conversationId={30} isConsumer={false} />);

      await screen.findByText("Avenida Corrientes 4320, Piso 3, Depto. B");
      expect(screen.queryByRole("button", { name: "Informar finalización" })).not.toBeInTheDocument();
      expect(screen.getByRole("note")).toHaveTextContent(/^Vas a poder informar que terminaste desde el (lunes|martes|miércoles|jueves|viernes|sábado|domingo) 10 de enero a las 18:00\.$/);
    });

    it("offers to go back to the conversation", async () => {
      const onViewConversation = vi.fn();
      render(
        <WorkOrderDetailModal open onClose={vi.fn()} workOrderId={10} conversationId={30} onViewConversation={onViewConversation} />
      );

      await userEvent.click(await screen.findByRole("button", { name: "Ver conversación" }));
      expect(onViewConversation).toHaveBeenCalled();
    });
  });
});
