import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CollectionView } from "./CollectionView";
import type { ProviderCollections } from "@/domain/provider/collections";

const collections: ProviderCollections = {
  period: { from: "2026-08-01T00:00:00-03:00", to: "2026-08-02T00:00:00-03:00", granularity: "day", timeZone: "America/Argentina/Buenos_Aires" },
  calculatedAt: "2026-08-02T00:00:00-03:00", currency: "ARS",
  results: { bookingDepositCents: 1200001, serviceBalanceCents: 2800002, totalCents: 4000003 },
  evolution: [{ from: "2026-08-01T00:00:00-03:00", to: "2026-08-02T00:00:00-03:00", bookingDepositCents: 0, serviceBalanceCents: 0, totalCents: 0 }],
  currentPending: { scheduled: { orders: 3, amountCents: 3000000 }, awaitingPayment: { orders: 2, amountCents: 1500000 } },
};
describe("CollectionView", () => {
  it("distinguishes seller collections and current pending balances with exact cents", () => {
    render(<CollectionView collections={collections} />);
    const results = screen.getByRole("region", { name: "Lo que cobraste en el período" });
    const period = screen.getByRole("region", { name: "Período consultado" });
    expect(period.compareDocumentPosition(results) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(results).getByText(/12\.000,01/)).toBeVisible();
    expect(within(results).getByText(/40\.000,03/)).toBeVisible();
    expect(screen.getByText(/No es el saldo de tu cuenta bancaria/)).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Lo que te falta cobrar" })).getAllByRole("definition").map(value => value.textContent)).toEqual(["2", "$\u00a015.000", "3", "$\u00a030.000"]);
    expect(screen.getByRole("link", { name: "Ver: Trabajos terminados esperando el pago" })).toHaveAttribute("href", "/prestador/trabajos?tab=to_close");
    expect(within(results).getAllByRole("definition").map(value => value.textContent)).toEqual(["$\u00a040.000,03", "$\u00a012.000,01", "$\u00a028.000,02"]);
    expect(within(screen.getByRole("table")).getAllByRole("cell").map(cell => cell.textContent)).toEqual(["$\u00a00"]);
  });

  it("shows the total per interval with its deposits and balances", () => {
    render(<CollectionView collections={{ ...collections, evolution: [{ from: "2026-08-01T00:00:00-03:00", to: "2026-08-02T00:00:00-03:00", bookingDepositCents: 1200000, serviceBalanceCents: 4800000, totalCents: 6000000 }, { from: "2026-08-02T00:00:00-03:00", to: "2026-08-03T00:00:00-03:00", bookingDepositCents: 0, serviceBalanceCents: 2000000, totalCents: 2000000 }] }} />);
    const cells = within(screen.getByRole("table")).getAllByRole("cell");
    expect(cells[0]).toHaveTextContent("$ 60.000Señas $ 12.000 · Saldos $ 48.000");
    expect(cells[1]).toHaveTextContent(/^\$ 20\.000Saldos \$ 20\.000$/);
  });
});
