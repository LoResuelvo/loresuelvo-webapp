import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActivityEvolution } from "./ActivityEvolution";

const intervals = [
  { from: "2026-11-09T00:00:00-03:00", to: "2026-11-16T00:00:00-03:00", confirmedBookings: 1, reportedCompletions: 0, fullyPaidWorkOrders: 0 },
  { from: "2026-11-30T00:00:00-03:00", to: "2026-12-07T00:00:00-03:00", confirmedBookings: 5, reportedCompletions: 1, fullyPaidWorkOrders: 1 },
];

describe("ActivityEvolution", () => {
  it("lists each week with its three counts and a bar only where there is activity", () => {
    const { container } = render(<ActivityEvolution intervals={intervals} granularity="week" />);
    const rows = within(screen.getByRole("table", { name: "Cómo fue el período" })).getAllByRole("row");

    expect(within(rows[0]).getAllByRole("columnheader").map(header => header.textContent)).toEqual(["Fecha", "Contratados", "Terminados", "Cobrados"]);
    expect(within(rows[1]).getByRole("rowheader")).toHaveTextContent("Del 9/11 al 15/11");
    expect(within(rows[1]).getAllByRole("cell").map(cell => cell.textContent)).toEqual(["1", "0", "0"]);
    expect(within(rows[2]).getAllByRole("cell").map(cell => cell.textContent)).toEqual(["5", "1", "1"]);
    expect(container.querySelectorAll('[aria-hidden="true"].rounded-full')).toHaveLength(4);
  });
});
