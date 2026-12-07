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
    expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute(
      "href",
      "/consumidor/buscar?category_id=2",
    );
  });

  it("returns to the selected category when it differs from the provider profile category", () => {
    render(
      <ProviderProfileView
        session={null}
        provider={aProviderProfile({ categoryId: 2 })}
        origin={{ kind: "search", categoryId: 1 }}
      />,
    );

    expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute(
      "href",
      "/consumidor/buscar?category_id=1",
    );
  });

  it("returns to the chat with the provider when the profile was opened from it", () => {
    render(<ProviderProfileView session={null} provider={aProviderProfile({ id: 7 })} origin={{ kind: "chat" }} />);

    expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute(
      "href",
      "/consumidor/mensajes?provider_id=7",
    );
  });

  it("returns to the assistant consultation when the profile was opened from a recommendation", () => {
    render(
      <ProviderProfileView
        session={null}
        provider={aProviderProfile()}
        origin={{ kind: "assistant", conversationId: "9077" }}
      />,
    );

    expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute(
      "href",
      "/consumidor/mensajes-ia?id=9077",
    );
  });

  it("opens the existing work request modal from the profile", () => {
    render(<ProviderProfileView session={null} provider={aProviderProfile()} />);

    fireEvent.click(within(screen.getByRole("region", { name: "Juan Gómez" })).getByRole("button", { name: "Contactar" }));

    expect(screen.getByRole("heading", { name: "Pedile un presupuesto a Juan" })).toBeVisible();
  });

  it("renders the public rating summary in the opinions section with decorative stars", () => {
    render(<ProviderProfileView session={null} provider={aProviderProfile()} />);

    const opinions = screen.getByRole("region", { name: "Opiniones" });
    const rating = within(opinions).getByRole("group", { name: /reputación/i });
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

  it("shows the completed jobs count in the provider presentation", () => {
    render(
      <ProviderProfileView
        session={null}
        provider={aProviderProfile({ workOrders: [aWorkOrder({ id: 1 }), aWorkOrder({ id: 2 })] })}
      />,
    );

    const presentation = screen.getByRole("region", { name: "Juan Gómez" });
    expect(within(presentation).getByText("2 trabajos realizados")).toBeVisible();
  });

  it("offers the contact action in the presentation only when there is no history", () => {
    render(<ProviderProfileView session={null} provider={aProviderProfile()} />);

    const presentation = screen.getByRole("region", { name: "Juan Gómez" });
    expect(within(presentation).getByRole("button", { name: "Contactar" })).toBeVisible();
    expect(screen.getAllByRole("button", { name: "Contactar" })).toHaveLength(1);
  });

  it("offers the contact action again after the work history", () => {
    render(<ProviderProfileView session={null} provider={aProviderProfile({ workOrders: [aWorkOrder()] })} />);

    const history = screen.getByRole("region", { name: "Historial de trabajos" });
    expect(within(history).getByText("Contale tu problema y coordinan el trabajo por chat.")).toBeVisible();
    expect(within(history).getByRole("button", { name: "Contactar" })).toBeVisible();
  });

  it("summarizes how the published reviews are distributed by stars", () => {
    render(
      <ProviderProfileView
        session={null}
        provider={aProviderProfile({
          workOrders: [
            aWorkOrder({ id: 1, review: { rating: 5, description: "Excelente" } }),
            aWorkOrder({ id: 2, review: { rating: 5, description: "Muy bien" } }),
            aWorkOrder({ id: 3, review: { rating: 2, description: "Regular" } }),
            aWorkOrder({ id: 4, review: undefined }),
          ],
        })}
      />,
    );

    const distribution = screen.getByRole("region", { name: "Opiniones" });
    expect(within(distribution).getByText("Las barras muestran las 3 reseñas publicadas.")).toBeVisible();
    expect(within(distribution).getByText("5 estrellas: 2 reseñas")).toBeInTheDocument();
    expect(within(distribution).getByText("2 estrellas: 1 reseña")).toBeInTheDocument();
    expect(within(distribution).getByText("1 estrella: 0 reseñas")).toBeInTheDocument();
  });

  it("hides the rating distribution when no review was published", () => {
    render(
      <ProviderProfileView session={null} provider={aProviderProfile({ workOrders: [aWorkOrder({ id: 1, review: undefined })] })} />,
    );

    expect(screen.queryByText(/estrellas?: \d+ reseñas?/)).not.toBeInTheDocument();
  });

  it("shows the first five jobs and reveals the rest on demand", () => {
    const workOrders = Array.from({ length: 7 }, (_, index) =>
      aWorkOrder({ id: index + 1, description: `Trabajo ${index + 1}` }),
    );
    render(<ProviderProfileView session={null} provider={aProviderProfile({ workOrders })} />);

    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(5);

    fireEvent.click(screen.getByRole("button", { name: "Ver 2 trabajos más" }));

    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(7);
    expect(screen.queryByRole("button", { name: /trabajos? más/ })).not.toBeInTheDocument();
  });
});
