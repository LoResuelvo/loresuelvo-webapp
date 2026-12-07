import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ConversionFunnel } from "./ConversionFunnel";
import type { ProviderConversion } from "@/domain/provider/conversion";
import { t } from "@/infrastructure/i18n/translations";
import { ROUTES } from "@/lib/routes";

const mockConversion: ProviderConversion = {
  period: {
    from: "2026-08-01T00:00:00-03:00",
    to: "2026-08-31T00:00:00-03:00",
    timeZone: "America/Argentina/Buenos_Aires",
  },
  observedAt: "2026-09-15T10:30:00-03:00",
  proposals: {
    stages: {
      issued: 10,
      contracted: 6,
      reported: 4,
      paid: 2,
    },
    rates: {
      contracted: {
        cohort: { numerator: 6, denominator: 10, percentage: 60 },
        previousStage: { numerator: 6, denominator: 10, percentage: 60 },
      },
      reported: {
        cohort: { numerator: 4, denominator: 10, percentage: 40 },
        previousStage: { numerator: 4, denominator: 6, percentage: 66.67 },
      },
      paid: {
        cohort: { numerator: 2, denominator: 10, percentage: 20 },
        previousStage: { numerator: 2, denominator: 4, percentage: 50 },
      },
    },
    uncontracted: 4,
  },
  requests: {
    received: 15,
    accepted: 10,
    pending: 2,
    acceptanceRate: {
      numerator: 10,
      denominator: 15,
      percentage: 66.67,
    },
  },
};

describe("ConversionFunnel", () => {
  it("renders the 4 funnel stages with their counts and rates", () => {
    render(<ConversionFunnel data={mockConversion} />);

    const issuedStage = screen.getByTestId("funnel-stage-issued");
    expect(issuedStage).toHaveTextContent(t.providerConversion.issued);
    expect(issuedStage).toHaveTextContent("10");

    const contractedStage = screen.getByTestId("funnel-stage-contracted");
    expect(contractedStage).toHaveTextContent(t.providerConversion.contracted);
    expect(contractedStage).toHaveTextContent("6");
    expect(contractedStage).toHaveTextContent("60 % de los enviados");
    expect(within(contractedStage).getByRole("img")).toHaveAccessibleName("Contratados: 6. 6 de 10 enviados (60 %). Respecto del paso anterior: 6 de 10 enviados (60 %)");

    const reportedStage = screen.getByTestId("funnel-stage-reported");
    expect(reportedStage).toHaveTextContent(t.providerConversion.reported);
    expect(reportedStage).toHaveTextContent("4");
    expect(reportedStage).toHaveTextContent("40 % de los enviados");
    expect(reportedStage).toHaveTextContent("Respecto del paso anterior: 4 de 6 contratados (67 %)");

    const paidStage = screen.getByTestId("funnel-stage-paid");
    expect(paidStage).toHaveTextContent(t.providerConversion.paid);
    expect(paidStage).toHaveTextContent("2");
    expect(paidStage).toHaveTextContent("20 % de los enviados");
    expect(paidStage).toHaveTextContent("Respecto del paso anterior: 2 de 4 terminados (50 %)");
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });

  it("renders uncontracted proposals without words like rechazadas or perdidas", () => {
    const { container } = render(<ConversionFunnel data={mockConversion} />);

    const uncontracted = screen.getByTestId("uncontracted-proposals");
    expect(uncontracted).toHaveTextContent(t.providerConversion.uncontracted);
    expect(uncontracted).toHaveTextContent("4");

    const text = container.textContent || "";
    expect(/rechazada|rechazadas|perdida|perdidas/i.test(text)).toBe(false);
  });

  it("shows a concise period without an update time before the funnel", () => {
    render(<ConversionFunnel data={mockConversion} />);

    const period = screen.getByTestId("conversion-period");
    const firstStage = screen.getByTestId("funnel-stage-issued");
    expect(period.compareDocumentPosition(firstStage) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(period).toBeInTheDocument();
    expect(period).toHaveTextContent("1/8/26");
    expect(period).toHaveTextContent("30/8/26");

    expect(screen.queryByText(/15\/9\/26/)).toBeNull();

    expect(screen.getByText(t.providerConversion.cohortHelp)).toBeInTheDocument();
  });

  it("links pending proposals and requests to where they are handled, after the funnel", () => {
    render(<ConversionFunnel data={mockConversion} />);

    expect(screen.getByRole("link", { name: t.providerConversion.viewAllProposals })).toHaveAttribute("href", "/prestador/trabajos?tab=proposals");
    expect(screen.getByRole("link", { name: `Ver: ${t.providerConversion.requestsPending}` })).toHaveAttribute("href", ROUTES.provider.home);
    const requests = screen.getByTestId("conversion-requests-section");
    expect(screen.getByTestId("funnel-stage-issued").compareDocumentPosition(requests) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("answers how many of every 10 proposals get contracted", () => {
    render(<ConversionFunnel data={mockConversion} />);

    const headline = screen.getByTestId("conversion-headline");
    expect(headline).toHaveTextContent("De cada 10 presupuestos que enviás, te contratan 6.");
    expect(headline).toHaveTextContent("6 de 10 presupuestos enviados en estas fechas.");
  });

  it("says no proposals were sent instead of a rate when the cohort is empty", () => {
    const empty = { ...mockConversion, proposals: { ...mockConversion.proposals, stages: { issued: 0, contracted: 0, reported: 0, paid: 0 } } };
    render(<ConversionFunnel data={empty} />);

    expect(screen.getByTestId("conversion-headline")).toHaveTextContent(t.providerConversion.noProposalsSent);
  });

  it("lists the proposals of the period still waiting for the client", () => {
    vi.useFakeTimers({ now: new Date("2026-08-20T12:00:00-03:00"), toFake: ["Date"] });
    const awaiting = [
      { id: 1, clientId: 9, client: "Juan Pérez", amountCents: 4500000, sentOn: "2026-08-05T10:00:00-03:00" },
      { id: 2, clientId: 8, client: "Ana Gómez", amountCents: 1800000, sentOn: "2026-08-19T10:00:00-03:00" },
      { id: 3, clientId: 7, client: "Fuera del período", amountCents: 1000000, sentOn: "2026-07-20T10:00:00-03:00" },
    ];
    render(<ConversionFunnel data={mockConversion} awaitingProposals={awaiting} />);

    const rows = screen.getAllByTestId("awaiting-proposal");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("Juan Pérez");
    expect(rows[0]).toHaveTextContent("$ 45.000");
    expect(rows[0]).toHaveTextContent("enviado hace 15 días");
    expect(rows[1]).toHaveTextContent("enviado ayer");
    expect(within(rows[0]).getByRole("link", { name: "Escribirle" })).toHaveAttribute("href", "/prestador/mensajes?consumer_id=9");
    vi.useRealTimers();
  });
});
