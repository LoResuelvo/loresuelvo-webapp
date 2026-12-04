import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type {
  ProviderProfile,
  ProviderProfileWorkOrder,
} from "@/domain/provider/types";
import ProviderProfileView from "./ProviderProfileView";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({ push: vi.fn() })),
  usePathname: vi.fn(() => "/consumidor/prestadores/7"),
}));

function aWorkOrder(overrides: Partial<ProviderProfileWorkOrder> = {}): ProviderProfileWorkOrder {
  return {
    id: 10,
    scheduledOn: { isoString: "2026-08-20T10:00:00Z" },
    description: "Reparación de cañería en cocina",
    completionReport: {
      description: "Trabajo finalizado correctamente y verificado.",
      reportedOn: { isoString: "2026-08-20T12:00:00Z" },
    },
    ...overrides,
  };
}

function aProviderProfile(overrides: Partial<ProviderProfile> = {}): ProviderProfile {
  return {
    id: 7,
    name: "Juan",
    surname: "Gómez",
    identityVerified: false,
    categoryName: "Plomería",
    profilePhotoUrl: "https://example.com/juan.jpg",
    rating: 4.8,
    reviews: 12,
    workOrders: [],
    ...overrides,
  };
}

describe("ProviderProfileView", () => {
  it("preserves public presentation without an identity message for an unverified provider", () => {
    render(<ProviderProfileView session={null} provider={aProviderProfile({ name: "Pedro", surname: "Dib", identityVerified: false })} />);

    const presentation = screen.getByRole("region", { name: "Pedro Dib" });
    expect(within(presentation).getByText("Plomería")).toBeVisible();
    expect(presentation).not.toHaveTextContent(/identidad|verificaci[oó]n|rechaz|advertencia/i);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows readable identity verification in the provider presentation", () => {
    render(<ProviderProfileView session={null} provider={aProviderProfile({ identityVerified: true })} />);

    const presentation = screen.getByRole("region", { name: "Juan Gómez" });
    expect(within(presentation).getByText("Identidad verificada", { exact: true })).toBeVisible();
    expect(within(screen.getByRole("group", { name: /reputación/i })).queryByText("Identidad verificada")).not.toBeInTheDocument();
  });

  it("renders the provider name, photo and category", () => {
    render(<ProviderProfileView session={null} provider={aProviderProfile({ categoryId: 2 })} />);

    expect(screen.getByRole("heading", { name: "Juan Gómez" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /juan gómez/i })).toHaveAttribute(
      "src",
      "https://example.com/juan.jpg",
    );
    expect(screen.getByText("Plomería")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /volver a los resultados/i })).toHaveAttribute(
      "href",
      "/consumidor/buscar?category_id=2",
    );
  });

  it("returns to the selected category when it differs from the provider profile category", () => {
    render(
      <ProviderProfileView
        session={null}
        provider={aProviderProfile({ categoryId: 2 })}
        returnCategoryId={1}
      />,
    );

    expect(screen.getByRole("link", { name: /volver a los resultados/i })).toHaveAttribute(
      "href",
      "/consumidor/buscar?category_id=1",
    );
  });

  it("shows the provider's actual coverage zones", () => {
    render(
      <ProviderProfileView
        session={null}
        provider={aProviderProfile({
          coverageZones: [
            { id: 4, name: "Villa Urquiza" },
            { id: 5, name: "Saavedra" },
          ],
        })}
      />,
    );

    const coverage = screen.getByRole("region", { name: "Zonas de cobertura" });
    expect(within(coverage).getByText("Villa Urquiza")).toBeVisible();
    expect(within(coverage).getByText("Saavedra")).toBeVisible();
  });

  it("explains when no coverage zones have been reported", () => {
    render(<ProviderProfileView session={null} provider={aProviderProfile()} />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Este prestador todavía no informó sus zonas de cobertura.",
    );
  });

  it("opens the existing work request modal from the profile", () => {
    render(<ProviderProfileView session={null} provider={aProviderProfile()} />);

    fireEvent.click(screen.getByRole("button", { name: "Solicitar trabajo" }));

    expect(screen.getByRole("heading", { name: "Pedile un presupuesto a Juan" })).toBeVisible();
  });

  it("renders the public rating summary next to the provider name with decorative stars", () => {
    render(<ProviderProfileView session={null} provider={aProviderProfile()} />);

    const presentation = screen.getByRole("region", { name: "Juan Gómez" });
    const rating = within(presentation).getByRole("group", { name: /reputación/i });
    expect(within(rating).getByText("4.8", { exact: true })).toBeInTheDocument();
    expect(within(rating).getByText("12 reseñas", { exact: true })).toBeInTheDocument();
    expect(rating.querySelector("[aria-hidden='true']")).not.toBeNull();
  });

  it("uses the singular when the provider has a single review", () => {
    render(<ProviderProfileView session={null} provider={aProviderProfile({ rating: 5, reviews: 1 })} />);

    expect(screen.getByText("1 reseña", { exact: true })).toBeInTheDocument();
  });

  it("renders an explicit accessible empty state when the provider has no reviews", () => {
    render(
      <ProviderProfileView
        session={null}
        provider={aProviderProfile({ rating: 0, reviews: 0 })}
      />,
    );

    expect(screen.getByText("Este prestador todavía no tiene reseñas.", { exact: true })).toBeInTheDocument();
  });

  it("renders a paid work with its completion report and review", () => {
    render(
      <ProviderProfileView
        session={null}
        provider={aProviderProfile({
          workOrders: [
            aWorkOrder({
              review: {
                rating: 5,
                description: "Excelente servicio, muy puntual y prolijo.",
              },
            }),
          ],
        })}
      />,
    );

    expect(screen.getByRole("heading", { name: /historial de trabajos/i })).toBeInTheDocument();
    expect(screen.getByRole("article")).toHaveTextContent("Reparación de cañería en cocina");
    expect(screen.getByRole("heading", { name: /reporte de finalización/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /reseña del cliente/i })).toBeInTheDocument();
    expect(screen.getByText("Calificación: 5.0 de 5")).toBeInTheDocument();
    expect(screen.getByText("“Excelente servicio, muy puntual y prolijo.”")).toBeInTheDocument();
  });

  it("renders an explicit empty state when a work has no review", () => {
    render(
      <ProviderProfileView
        session={null}
        provider={aProviderProfile({ workOrders: [aWorkOrder()] })}
      />,
    );

    expect(screen.getByText("Este trabajo todavía no tiene reseña.", { exact: true })).toBeInTheDocument();
  });

  it("renders an explicit empty state when the provider has no public work history", () => {
    render(
      <ProviderProfileView
        session={null}
        provider={aProviderProfile({ rating: 0, reviews: 0, workOrders: [] })}
      />,
    );

    expect(screen.getByRole("heading", { name: /historial de trabajos/i })).toBeInTheDocument();
    expect(screen.getByText("Este prestador todavía no tiene historial público.", { exact: true })).toBeInTheDocument();
  });

  it("preserves the work order received from the public profile", () => {
    render(
      <ProviderProfileView
        session={null}
        provider={aProviderProfile({
          workOrders: [
            aWorkOrder({ id: 10, description: "Reparación de cañería" }),
            aWorkOrder({ id: 11, description: "Cambio de grifería" }),
          ],
        })}
      />,
    );

    const headings = screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
    expect(headings).toEqual(["Reparación de cañería", "Cambio de grifería"]);
  });
});
