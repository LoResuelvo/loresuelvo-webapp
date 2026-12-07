import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { RecommendedProvidersList } from "./RecommendedProvidersList";
import { RecommendedProvider } from "@/domain/messaging/types";
import type { ProviderHighlights } from "@/domain/provider/provider-highlights";
import { getProvidersHighlightsAction } from "@/app/consumidor/mensajes-ia/actions";
import { t } from "@/infrastructure/i18n/translations";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/app/consumidor/mensajes-ia/actions", () => ({
  getProvidersHighlightsAction: vi.fn(),
}));

const highlight = (overrides: Partial<ProviderHighlights> = {}): ProviderHighlights => ({
  rating: null,
  reviews: 0,
  identityVerified: false,
  completedJobs: 0,
  ...overrides,
});

const buildProviders = (count: number): RecommendedProvider[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Nombre${i + 1}`,
    surname: `Apellido${i + 1}`,
    categoryName: "Plomería",
  }));

const professionalRequired = {
  outcome: "professional_required" as const,
  problemCategory: { id: 4, name: "Plomería" },
};

const mockProviders: RecommendedProvider[] = [
  { id: 1, name: "Juan", surname: "Pérez", categoryName: "Plomería", profilePhotoUrl: "https://example.com/photo.jpg" },
  { id: 2, name: "María", surname: "Gómez", categoryName: "Plomería" },
];

describe("RecommendedProvidersList", () => {
  beforeEach(() => {
    vi.mocked(getProvidersHighlightsAction).mockResolvedValue({
      1: highlight({ rating: 4.6, reviews: 12, identityVerified: true, completedJobs: 9 }),
    });
  });

  it("shows the same reputation details as the search results", async () => {
    render(<RecommendedProvidersList providers={mockProviders} diagnosisCompleted />);

    const [first, second] = await screen.findAllByTestId("recommended-provider");
    const highlights = within(first).getByTestId("provider-highlights");
    expect(highlights).toHaveTextContent("4,6");
    expect(highlights).toHaveTextContent("(12 reseñas)");
    expect(highlights).toHaveTextContent("9 trabajos realizados");
    expect(within(first).getByText(t.consumerSearch.identityVerified)).toBeInTheDocument();
    expect(second).not.toHaveTextContent(t.consumerSearch.identityVerified);
  });

  it("shows new providers as new instead of an empty rating", async () => {
    vi.mocked(getProvidersHighlightsAction).mockResolvedValue({ 2: highlight() });

    render(<RecommendedProvidersList providers={[mockProviders[1]]} diagnosisCompleted />);

    const card = await screen.findByTestId("recommended-provider");
    expect(within(card).getByTestId("provider-highlights")).toHaveTextContent(t.consumerSearch.providerCard.newProvider);
  });

  it("explains that providers are loading until their reputation arrives", () => {
    vi.mocked(getProvidersHighlightsAction).mockReturnValue(new Promise(() => undefined));

    render(<RecommendedProvidersList providers={mockProviders} diagnosisCompleted />);

    expect(screen.getByRole("status")).toHaveTextContent(t.aiDiagnosis.loadingProviders);
    expect(screen.queryByTestId("recommended-provider")).not.toBeInTheDocument();
  });

  it("still shows the providers when their reputation cannot be loaded", async () => {
    vi.mocked(getProvidersHighlightsAction).mockRejectedValue(new Error("down"));

    render(<RecommendedProvidersList providers={mockProviders} diagnosisCompleted />);

    expect(await screen.findAllByTestId("recommended-provider")).toHaveLength(2);
  });

  it("should render InfoBanner when providers array is empty but diagnosis is completed", () => {
    render(<RecommendedProvidersList providers={[]} diagnosisCompleted={true} />);
    expect(screen.getByText(t.aiDiagnosis.noProvidersFound)).toBeInTheDocument();
  });

  it("should not render anything when diagnosis is not completed", () => {
    const { container } = render(<RecommendedProvidersList providers={mockProviders} diagnosisCompleted={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("should not render anything when assessment is collecting_information", () => {
    const assessment = { outcome: "collecting_information" as const };
    const { container } = render(<RecommendedProvidersList providers={mockProviders} assessment={assessment} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("RecommendedProvidersList ranked by the assistant", () => {
  const assistantPicks: RecommendedProvider[] = [
    { id: 7, name: "Ana", surname: "Ruiz", categoryName: "Electricidad", recommendationReason: "Instaló ventiladores de techo con muy buenas reseñas." },
    { id: 2, name: "Beto", surname: "Sosa", categoryName: "Electricidad", recommendationReason: "Hizo instalaciones eléctricas recientes en tu zona." },
  ];

  beforeEach(() => {
    vi.mocked(getProvidersHighlightsAction).mockResolvedValue({
      2: highlight({ rating: 5, reviews: 40 }),
      7: highlight({ rating: 3, reviews: 2 }),
    });
  });

  it("keeps the assistant's order and explains why each provider was chosen", async () => {
    render(<RecommendedProvidersList providers={assistantPicks} assessment={professionalRequired} />);

    const cards = screen.getAllByTestId("recommended-provider");
    expect(cards.map((card) => within(card).getByRole("link").textContent)).toEqual(["Ana Ruiz", "Beto Sosa"]);
    expect(within(cards[0]).getByTestId("recommendation-reason")).toHaveTextContent(
      "Instaló ventiladores de techo con muy buenas reseñas.",
    );
    expect(screen.getByTestId("recommended-providers-hint")).toHaveTextContent(t.aiDiagnosis.assistantRankingHint);
    expect(await within(cards[1]).findByTestId("provider-highlights")).toHaveTextContent("(40 reseñas)");
  });
});

describe("RecommendedProvidersList without an assistant ranking", () => {
  beforeEach(() => {
    vi.mocked(getProvidersHighlightsAction).mockResolvedValue({
      5: highlight({ rating: 5, reviews: 30 }),
      2: highlight({ rating: 4.8, reviews: 15 }),
      7: highlight({ rating: 4.5, reviews: 10 }),
      1: highlight({ rating: 3, reviews: 2 }),
    });
  });

  const shownNames = () =>
    screen.getAllByTestId("recommended-provider").map((card) => within(card).getByRole("link").textContent);

  it("shows the three providers with the best reputation first", async () => {
    render(<RecommendedProvidersList providers={buildProviders(8)} assessment={professionalRequired} />);

    await screen.findAllByTestId("recommended-provider");
    expect(shownNames()).toEqual(["Nombre5 Apellido5", "Nombre2 Apellido2", "Nombre7 Apellido7"]);
    expect(screen.getByTestId("recommended-providers-hint")).toHaveTextContent(
      t.aiDiagnosis.providersInZone(8, "Plomería"),
    );
  });

  it("shows more providers in the same conversation without leaving it", async () => {
    render(<RecommendedProvidersList providers={buildProviders(8)} assessment={professionalRequired} />);

    await userEvent.click(await screen.findByRole("button", { name: t.aiDiagnosis.showMoreProviders(5) }));
    expect(shownNames()).toHaveLength(6);

    await userEvent.click(screen.getByRole("button", { name: t.aiDiagnosis.showMoreProviders(2) }));
    expect(shownNames()).toHaveLength(8);
    expect(screen.queryByRole("button", { name: /Ver más profesionales/ })).not.toBeInTheDocument();
  });

  it("does not offer more providers when every provider is already shown", async () => {
    render(<RecommendedProvidersList providers={buildProviders(3)} assessment={professionalRequired} />);

    expect(await screen.findAllByTestId("recommended-provider")).toHaveLength(3);
    expect(screen.queryByRole("button", { name: /Ver más profesionales/ })).not.toBeInTheDocument();
  });
});
