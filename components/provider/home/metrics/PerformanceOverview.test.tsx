import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PerformanceOverview from "./PerformanceOverview";
import { ROUTES } from "@/lib/routes";

describe("PerformanceOverview", () => {
  it("links to performance without presenting fabricated income or comparison", () => {
    render(<PerformanceOverview />);
    expect(screen.getByRole("complementary", { name: "Tu desempeño" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver mi desempeño" })).toHaveAttribute("href", ROUTES.provider.activity);
    expect(screen.queryByText(/vs mes anterior/)).not.toBeInTheDocument();
    expect(screen.queryByText(/\$0/)).not.toBeInTheDocument();
  });

  it("shows what clients still owe and the last 30 days figures", () => {
    render(
      <PerformanceOverview
        summary={{
          collectedCents: 27440000,
          paidJobs: 2,
          rating: { average: 4, reviewCount: 4 },
        }}
      />
    );

    expect(screen.getByRole("region", { name: "Últimos 30 días" })).toBeInTheDocument();
    expect(screen.getByText("Cobrado").nextSibling).toHaveTextContent(/\$\s274\.400/);
    expect(screen.getByText("Trabajos pagados").nextSibling).toHaveTextContent("2");
    expect(screen.getByText("Calificación").nextSibling).toHaveTextContent("4,0 (4 reseñas)");
  });

  it("only shows the figures it could load", () => {
    render(<PerformanceOverview summary={{ collectedCents: null, paidJobs: 0, rating: null }} />);

    expect(screen.queryByText("Cobrado")).not.toBeInTheDocument();
    expect(screen.queryByText("Calificación")).not.toBeInTheDocument();
    expect(screen.getByText("Trabajos pagados").nextSibling).toHaveTextContent("0");
  });

  it("explains the section when no figure could be loaded", () => {
    render(<PerformanceOverview summary={{ collectedCents: null, paidJobs: null, rating: null }} />);

    expect(screen.queryByText("Últimos 30 días")).not.toBeInTheDocument();
    expect(screen.getByText(/Mirá cuánto cobraste/)).toBeInTheDocument();
  });
});
