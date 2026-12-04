import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ReviewWorkOrderForm } from "./ReviewWorkOrderForm";
import { t } from "@/infrastructure/i18n/translations";

type SubmitResult = { ok: boolean; status?: number | null };

function renderForm(submitResult: SubmitResult = { ok: true }) {
  const props = {
    onSubmitReview: vi.fn().mockResolvedValue(submitResult),
    onCancel: vi.fn(),
    onReviewed: vi.fn(),
  };
  render(<ReviewWorkOrderForm {...props} />);
  return props;
}

describe("ReviewWorkOrderForm", () => {
  it("keeps the submit button disabled until a rating is chosen", async () => {
    const user = userEvent.setup();
    renderForm();

    expect(screen.getByText("0/500")).toBeInTheDocument();
    expect(screen.getByTestId("submit-review-button")).toBeDisabled();

    await user.click(screen.getByRole("radio", { name: "5 estrellas" }));

    expect(screen.getByTestId("submit-review-button")).toBeEnabled();
  });

  it("counts the comment characters", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByTestId("review-comment-input"), "Excelente trabajo");

    expect(screen.getByText("17/500")).toBeInTheDocument();
  });

  it("sends the rating and comment and tells the job card it was reviewed", async () => {
    const user = userEvent.setup();
    const props = renderForm();

    await user.click(screen.getByRole("radio", { name: "5 estrellas" }));
    await user.type(screen.getByTestId("review-comment-input"), "Excelente atención");
    await user.click(screen.getByTestId("submit-review-button"));

    expect(props.onSubmitReview).toHaveBeenCalledWith({ rating: 5, comment: "Excelente atención" });
    await waitFor(() => expect(props.onReviewed).toHaveBeenCalledTimes(1));
  });

  it("explains that the job was already reviewed on a conflict", async () => {
    const user = userEvent.setup();
    const props = renderForm({ ok: false, status: 409 });

    await user.click(screen.getByRole("radio", { name: "4 estrellas" }));
    await user.click(screen.getByTestId("submit-review-button"));

    expect(await screen.findByText(t.workOrderReview.errors.alreadyReviewed)).toBeInTheDocument();
    expect(props.onReviewed).not.toHaveBeenCalled();
  });

  it("keeps the comment when the server fails", async () => {
    const user = userEvent.setup();
    renderForm({ ok: false, status: 500 });

    await user.click(screen.getByRole("radio", { name: "5 estrellas" }));
    const comment = screen.getByTestId("review-comment-input");
    await user.type(comment, "Buen trabajo");
    await user.click(screen.getByTestId("submit-review-button"));

    expect(await screen.findByText(t.workOrderReview.errors.serverError)).toBeInTheDocument();
    expect(comment).toHaveValue("Buen trabajo");
  });

  it("goes back without reviewing when cancelled", async () => {
    const user = userEvent.setup();
    const props = renderForm();

    await user.click(screen.getByRole("button", { name: t.workOrderReview.cancelButton }));

    expect(props.onCancel).toHaveBeenCalledTimes(1);
    expect(props.onSubmitReview).not.toHaveBeenCalled();
  });
});
