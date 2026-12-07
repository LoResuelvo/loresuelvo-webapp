import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WorkOrderActionsSection } from "./WorkOrderActionsSection";

vi.mock("@/app/work-orders/actions", () => ({
  createServiceBalanceCheckoutAction: vi.fn(),
}));

describe("WorkOrderActionsSection", () => {
  it("renders the balance payment when the viewer can pay it", () => {
    render(
      <WorkOrderActionsSection
        workOrderId={10}
        canPayBalance
        amountCents={1500000}
        canRate={false}
        onOpenReview={vi.fn()}
        canReportReview={false}
        isReportSubmitting={false}
        onReportReview={vi.fn()}
      />
    );

    expect(screen.getByText("Pago del saldo del servicio")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Pagar saldo del servicio" })
    ).toBeInTheDocument();
  });

  it("renders review button when canRate is true and calls onOpenReview on click", async () => {
    const user = userEvent.setup();
    const handleOpenReview = vi.fn();

    render(
      <WorkOrderActionsSection
        workOrderId={10}
        canPayBalance={false}
        amountCents={1500000}
        canRate={true}
        onOpenReview={handleOpenReview}
        canReportReview={false}
        isReportSubmitting={false}
        onReportReview={vi.fn()}
      />
    );

    const button = screen.getByTestId("open-review-button");
    expect(button).toBeInTheDocument();
    await user.click(button);

    expect(handleOpenReview).toHaveBeenCalledTimes(1);
  });

  it("renders the report button when a review can be reported", async () => {
    const user = userEvent.setup();
    const handleReportReview = vi.fn();

    render(
      <WorkOrderActionsSection
        workOrderId={10}
        canPayBalance={false}
        amountCents={1500000}
        canRate={false}
        onOpenReview={vi.fn()}
        canReportReview={true}
        isReportSubmitting={false}
        onReportReview={handleReportReview}
      />
    );

    const button = screen.getByRole("button", { name: "Pedí que revisemos esta reseña" });
    await user.click(button);

    expect(handleReportReview).toHaveBeenCalledTimes(1);
  });
});
