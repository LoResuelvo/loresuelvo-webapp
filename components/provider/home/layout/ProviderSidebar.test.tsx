import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/infrastructure/i18n/translations";
import { ROUTES } from "@/lib/routes";
import ProviderSidebar from "@/components/provider/home/layout/ProviderSidebar";

const mockUsePathname = vi.fn(() => "/prestador/mi-perfil");

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
}));

describe("ProviderSidebar", () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue("/prestador/mi-perfil");
  });

  it("deja Mi Perfil fuera de la navegación y sin una opción activa", () => {
    render(<ProviderSidebar />);

    expect(
      screen.queryByRole("link", { name: t.sidebar.profile }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryAllByRole("link").filter((link) => link.getAttribute("aria-current") === "page"),
    ).toHaveLength(0);
  });

  it.each([
    ROUTES.provider.activity,
    ROUTES.provider.collections,
    ROUTES.provider.reputation,
    ROUTES.provider.conversion,
  ])("marca Mi desempeño como activo en %s", (pathname) => {
    mockUsePathname.mockReturnValue(pathname);
    render(<ProviderSidebar />);

    expect(screen.getByRole("link", { name: t.sidebar.performance })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("muestra el logo de la marca enlazado al inicio", () => {
    render(<ProviderSidebar />);

    expect(screen.getByRole("link", { name: t.header.brandHomeLink })).toHaveAttribute("href", ROUTES.home);
  });
});
