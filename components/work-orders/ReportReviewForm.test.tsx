import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReportReviewForm } from "./ReportReviewForm";

describe("ReportReviewForm", () => {
  const reported = vi.fn();

  beforeEach(() => {
    reported.mockClear();
  });

  it("should offer the four report reasons", () => {
    render(
      <ReportReviewForm onCancel={vi.fn()} onSubmitReport={vi.fn()} onReported={reported} />
    );

    expect(screen.getByRole("option", { name: "Lenguaje abusivo" })).toHaveValue(
      "abusive_language"
    );
    expect(screen.getByRole("option", { name: "Datos personales" })).toHaveValue(
      "personal_data"
    );
    expect(screen.getByRole("option", { name: "Spam o publicidad" })).toHaveValue(
      "spam_advertising"
    );
    expect(
      screen.getByRole("option", { name: "Contenido ajeno al servicio" })
    ).toHaveValue("unrelated_content");
  });

  it("should submit a selected reason and explanation and tell the job card it was reported", async () => {
    const user = userEvent.setup();
    const submitReport = vi.fn().mockResolvedValue({ ok: true });

    render(
      <ReportReviewForm onCancel={vi.fn()} onSubmitReport={submitReport} onReported={reported} />
    );

    await user.selectOptions(screen.getByRole("combobox", { name: "Motivo" }), "personal_data");
    await user.type(
      screen.getByRole("textbox", { name: "Explicación (opcional)" }),
      "Publica mi teléfono sin mi autorización."
    );
    await user.click(screen.getByRole("button", { name: "Enviar reporte" }));

    expect(submitReport).toHaveBeenCalledWith({
      category: "personal_data",
      explanation: "Publica mi teléfono sin mi autorización.",
    });
    await waitFor(() => expect(reported).toHaveBeenCalledTimes(1));
  });

  it("should go back without submitting when cancelled", async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    const submitReport = vi.fn().mockResolvedValue({ ok: true });

    render(
      <ReportReviewForm onCancel={close} onSubmitReport={submitReport} onReported={reported} />
    );

    await user.selectOptions(screen.getByRole("combobox", { name: "Motivo" }), "personal_data");
    await user.type(
      screen.getByRole("textbox", { name: "Explicación (opcional)" }),
      "Publica mi teléfono sin mi autorización."
    );
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(close).toHaveBeenCalledTimes(1);
    expect(submitReport).not.toHaveBeenCalled();
  });

  it("should show an already-reported notice without finishing the step", async () => {
    const user = userEvent.setup();
    const submitReport = vi.fn().mockResolvedValue({ ok: false, status: 409 });

    render(
      <ReportReviewForm onCancel={vi.fn()} onSubmitReport={submitReport} onReported={reported} />
    );

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Motivo" }),
      "spam_advertising"
    );
    await user.click(screen.getByRole("button", { name: "Enviar reporte" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "La reseña ya fue reportada y no se puede enviar otro reporte."
    );
    expect(reported).not.toHaveBeenCalled();
  });

  it.each([
    { status: 400, message: "Revisá los datos del reporte e intentá nuevamente." },
    { status: 401, message: "No se pudo confirmar tu sesión. Iniciá sesión nuevamente." },
    { status: 403, message: "No tenés permiso para reportar esta reseña." },
    { status: 404, message: "La reseña no está disponible para reportar." },
    { status: 500, message: "No se pudo enviar el reporte. Intentá nuevamente." },
    { status: null, message: "No se pudo enviar el reporte. Intentá nuevamente." },
  ])("should show safe retry feedback for server status $status", async ({ status, message }) => {
    const user = userEvent.setup();
    const submitReport = vi.fn().mockResolvedValue({ ok: false, status });

    render(
      <ReportReviewForm onCancel={vi.fn()} onSubmitReport={submitReport} onReported={reported} />
    );

    await user.selectOptions(screen.getByRole("combobox", { name: "Motivo" }), "personal_data");
    await user.click(screen.getByRole("button", { name: "Enviar reporte" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.getByRole("button", { name: "Enviar reporte" })).toBeEnabled();
    expect(reported).not.toHaveBeenCalled();
  });

  it("should preserve the filled form and allow retry after a rejected submission", async () => {
    const user = userEvent.setup();
    const submitReport = vi
      .fn()
      .mockRejectedValueOnce(new Error("private backend response"))
      .mockResolvedValueOnce({ ok: true });

    render(
      <ReportReviewForm onCancel={vi.fn()} onSubmitReport={submitReport} onReported={reported} />
    );

    const reason = screen.getByRole("combobox", { name: "Motivo" });
    const explanation = screen.getByRole("textbox", { name: "Explicación (opcional)" });
    await user.selectOptions(reason, "personal_data");
    await user.type(explanation, "Publica mi teléfono sin mi autorización.");
    await user.click(screen.getByRole("button", { name: "Enviar reporte" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo enviar el reporte. Intentá nuevamente."
    );
    expect(screen.getByRole("alert")).not.toHaveTextContent("private backend response");
    expect(reason).toHaveValue("personal_data");
    expect(explanation).toHaveValue("Publica mi teléfono sin mi autorización.");
    expect(screen.getByRole("button", { name: "Enviar reporte" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Enviar reporte" }));

    expect(submitReport).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(reported).toHaveBeenCalledTimes(1));
  });

  it("should omit an empty optional explanation from the submission", async () => {
    const user = userEvent.setup();
    const submitReport = vi.fn().mockResolvedValue({ ok: true });

    render(
      <ReportReviewForm onCancel={vi.fn()} onSubmitReport={submitReport} onReported={reported} />
    );

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Motivo" }),
      "spam_advertising"
    );
    await user.click(screen.getByRole("button", { name: "Enviar reporte" }));

    expect(submitReport).toHaveBeenCalledWith({ category: "spam_advertising" });
  });

  it("should pass non-empty explanation text unchanged for server-side whitespace handling", async () => {
    const user = userEvent.setup();
    const submitReport = vi.fn().mockResolvedValue({ ok: true });

    render(
      <ReportReviewForm onCancel={vi.fn()} onSubmitReport={submitReport} onReported={reported} />
    );

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Motivo" }),
      "abusive_language"
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Explicación (opcional)" }), {
      target: { value: "\uFEFF" },
    });
    await user.click(screen.getByRole("button", { name: "Enviar reporte" }));

    expect(submitReport).toHaveBeenCalledWith({
      category: "abusive_language",
      explanation: "\uFEFF",
    });
  });

  it("should ask for a reason and preserve the form without submitting", async () => {
    const user = userEvent.setup();
    const submitReport = vi.fn().mockResolvedValue({ ok: true });

    render(
      <ReportReviewForm onCancel={vi.fn()} onSubmitReport={submitReport} onReported={reported} />
    );

    await user.click(screen.getByRole("button", { name: "Enviar reporte" }));

    const correction = screen.getByRole("alert");
    const reason = screen.getByRole("combobox", { name: "Motivo" });
    expect(correction).toHaveTextContent("Seleccioná un motivo para enviar el reporte.");
    expect(reason).toHaveAttribute("aria-invalid", "true");
    expect(reason).toHaveAttribute("aria-describedby", correction.id);
    expect(reason).toHaveValue("");
    expect(submitReport).not.toHaveBeenCalled();
  });

  it("should explain the 500 code point limit and preserve an overlong explanation", async () => {
    const user = userEvent.setup();
    const submitReport = vi.fn().mockResolvedValue({ ok: true });
    const explanation = "😀".repeat(501);

    render(
      <ReportReviewForm onCancel={vi.fn()} onSubmitReport={submitReport} onReported={reported} />
    );

    await user.selectOptions(screen.getByRole("combobox", { name: "Motivo" }), "personal_data");
    fireEvent.change(screen.getByRole("textbox", { name: "Explicación (opcional)" }), {
      target: { value: explanation },
    });
    await user.click(screen.getByRole("button", { name: "Enviar reporte" }));

    const correction = screen.getByRole("alert");
    const explanationField = screen.getByRole("textbox", { name: "Explicación (opcional)" });
    expect(correction).toHaveTextContent("Reducí la explicación a 500 caracteres o menos.");
    expect(explanationField).toHaveAttribute("aria-invalid", "true");
    expect(explanationField).toHaveAttribute("aria-describedby", correction.id);
    expect(explanationField).toHaveValue(explanation);
    expect(submitReport).not.toHaveBeenCalled();
  });

  it("should omit an explanation made only of Go-trimmed whitespace", async () => {
    const user = userEvent.setup();
    const submitReport = vi.fn().mockResolvedValue({ ok: true });

    render(
      <ReportReviewForm onCancel={vi.fn()} onSubmitReport={submitReport} onReported={reported} />
    );

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Motivo" }),
      "spam_advertising"
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Explicación (opcional)" }), {
      target: { value: " \u0085\u00a0\u3000 " },
    });
    await user.click(screen.getByRole("button", { name: "Enviar reporte" }));

    expect(submitReport).toHaveBeenCalledWith({ category: "spam_advertising" });
  });
});
