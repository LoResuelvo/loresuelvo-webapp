import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActivityView } from "./ActivityView";
import type { ProviderActivity } from "@/domain/provider/activity";
import { t } from "@/infrastructure/i18n/translations";

const activity: ProviderActivity = {
  period: { from: "2026-08-01T00:00:00-03:00", to: "2026-08-31T00:00:00-03:00", granularity: "day", timeZone: "America/Argentina/Buenos_Aires" },
  calculatedAt: "2026-08-31T00:00:00-03:00",
  results: { confirmedBookings: 4, reportedCompletions: 3, fullyPaidWorkOrders: 2, clientsServed: 3, newClients: 2, returningClients: 1, agreedValueCents: 12000000, averageValueCents: 4000000, currency: "ARS" },
  evolution: [{ from: "2026-08-01T00:00:00-03:00", to: "2026-08-02T00:00:00-03:00", confirmedBookings: 0, reportedCompletions: 0, fullyPaidWorkOrders: 0 }],
  currentPending: { requests: 7, scheduledOrders: 8, awaitingPaymentOrders: 9 },
};

describe("ActivityView", () => {
  it("shows API results, client split, contractual money and zero intervals", () => {
    render(<ActivityView activity={activity} />);
    const results = screen.getByRole("region", { name: "Resultados del período" });
    const period = screen.getByRole("region", { name: "Período consultado" });
    expect(period.compareDocumentPosition(results) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(period).getByTestId("activity-period")).toHaveTextContent("1/8/26 – 30/8/26");
    expect(within(results).getAllByRole("definition").map(value => value.textContent)).toEqual(["4", "3", "3", "$\u00a0120.000", "2", "2", "1", "$\u00a040.000"]);
    expect(screen.getByText("Clientes nuevos").nextElementSibling).toHaveTextContent("2");
    expect(screen.getByText("Clientes que volvieron").nextElementSibling).toHaveTextContent("1");
    expect(screen.getByText(t.providerActivity.valueHelp)).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Lo que tenés pendiente hoy" })).getAllByRole("definition").map(value => value.textContent)).toEqual(["7", "8", "9"]);
    expect(within(screen.getByRole("table")).getAllByRole("cell")).toHaveLength(3);
    within(screen.getByRole("table")).getAllByRole("cell").forEach(cell => expect(cell).toHaveTextContent("0"));
  });
});
