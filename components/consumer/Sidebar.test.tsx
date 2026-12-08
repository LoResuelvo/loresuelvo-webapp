import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Sidebar from "@/components/consumer/Sidebar";

const mockUsePathname = vi.fn(() => "/consumidor/home");

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
}));

describe("Sidebar", () => {
  it("navega al asistente desde la opción del consumidor", () => {
    render(<Sidebar />);

    expect(screen.getByRole("link", { name: "Asistente" })).toHaveAttribute(
      "href",
      "/consumidor/mensajes-ia",
    );
  });

  it("permite adaptar el menú al ancho disponible en el layout de perfil", () => {
    render(<Sidebar responsive />);

    expect(screen.getByRole("complementary")).toHaveClass("w-full", "md:w-56", "xl:w-[260px]");
    expect(screen.getByRole("navigation")).toHaveClass(
      "flex-row",
      "md:flex-col",
    );
  });
});

describe("Sidebar - opción activa", () => {
  it("marca solo la sección actual con aria-current", () => {
    mockUsePathname.mockReturnValue("/consumidor/mis-servicios");
    render(<Sidebar />);

    const activeLinks = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("aria-current") === "page");
    expect(activeLinks).toHaveLength(1);
    expect(activeLinks[0]).toHaveAttribute("href", "/consumidor/mis-servicios");
  });
});
