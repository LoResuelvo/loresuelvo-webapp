import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import InfoBanner from "@/components/messaging/InfoBanner";

describe("InfoBanner", () => {
  it("renderiza el mensaje recibido como children", () => {
    render(<InfoBanner>Hola, soy un aviso</InfoBanner>);
    expect(screen.getByText("Hola, soy un aviso")).toBeInTheDocument();
  });

  it("aplica el estilo info por defecto", () => {
    const { container } = render(<InfoBanner>Aviso</InfoBanner>);
    const banner = container.firstChild as HTMLElement;
    expect(banner.className).toContain("bg-brand-neutral");
    expect(banner.className).toContain("border-brand-line");
  });

  it("aplica el estilo warning cuando tone es warning", () => {
    const { container } = render(<InfoBanner tone="warning">Aviso</InfoBanner>);
    const banner = container.firstChild as HTMLElement;
    expect(banner.className).toContain("bg-brand-accent-soft");
    expect(banner.className).toContain("border-brand-accent");
  });

  it("expone el mensaje con role=status para lectores de pantalla", () => {
    render(<InfoBanner>Aviso accesible</InfoBanner>);
    expect(screen.getByRole("status")).toHaveTextContent("Aviso accesible");
  });
});
