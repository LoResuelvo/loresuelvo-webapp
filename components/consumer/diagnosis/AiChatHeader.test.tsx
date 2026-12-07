import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { AiChatHeader } from "./AiChatHeader";
import { t } from "@/infrastructure/i18n/translations";

describe("AiChatHeader", () => {
  it("names the conversation the consumer is reading", () => {
    render(<AiChatHeader title="Instalación de ventilador de techo" />);
    expect(screen.getByRole("heading", { name: "Instalación de ventilador de techo" })).toBeInTheDocument();
  });

  it("renders back button and triggers onBack when provided", () => {
    const handleBack = vi.fn();
    render(<AiChatHeader title="Nueva consulta" onBack={handleBack} />);

    const backButton = screen.getByRole("button", { name: t.aiDiagnosis.backToList });
    expect(backButton).toBeInTheDocument();

    fireEvent.click(backButton);
    expect(handleBack).toHaveBeenCalledTimes(1);
  });
});
