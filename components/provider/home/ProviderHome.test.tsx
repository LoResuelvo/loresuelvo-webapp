import { t } from "@/infrastructure/i18n/translations";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProviderHome from "./ProviderHome";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({
    push: vi.fn(),
  })),
  usePathname: vi.fn(() => "/prestador/home"),
}));

const mockSession = {
  user: {
    id: "provider-1",
    email: "prestador@loresuelvo.test",
    firstName: "Paula",
    lastName: "Rios",
  },
};

describe("ProviderHome", () => {

  it("renders the provider navigation sidebar", () => {
    render(<ProviderHome session={mockSession} workRequests={[]} scheduledJobs={[]} />);

    const navigation = screen.getByRole("navigation", {
      name: "Navegación del prestador",
    });

    expect(within(navigation).getByRole("link", { name: "Inicio" })).toBeInTheDocument();
    expect(within(navigation).queryByRole("link", { name: "Calendario" })).not.toBeInTheDocument();
    expect(within(navigation).getByRole("link", { name: "Mensajes" })).toBeInTheDocument();
    expect(within(navigation).getByRole("link", { name: "Trabajos" })).toBeInTheDocument();
    expect(within(navigation).queryByRole("link", { name: "Perfil" })).not.toBeInTheDocument();
  });

  it("shows empty state message when there are no work requests", () => {
    render(<ProviderHome session={mockSession} workRequests={[]} scheduledJobs={[]} />);

    const section = screen.getByRole("region", { name: "Solicitudes de trabajo" });
    expect(within(section).getByText("Cuando un cliente te pida un trabajo, lo vas a ver acá.")).toBeInTheDocument();
  });

  it("shows empty state message when there are no scheduled jobs", () => {
    render(<ProviderHome session={mockSession} workRequests={[]} scheduledJobs={[]} />);

    const section = screen.getByRole("region", { name: "Próximos trabajos" });
    expect(within(section).getByText(t.providerHome.scheduledJobsSection.emptyState)).toBeInTheDocument();
  });
});
