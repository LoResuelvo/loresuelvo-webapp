import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StatisticsFilters } from "./StatisticsFilters";

const period = { from: "2026-11-06T19:02:00.000Z", to: "2026-12-06T19:02:00.000Z", granularity: "week" as const, timeZone: "America/Argentina/Buenos_Aires" as const };

describe("StatisticsFilters period buttons", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-06T19:02:00Z")); });
  afterEach(() => vi.useRealTimers());

  it("marks the current preset and applies another one right away", () => {
    const onApply = vi.fn();
    render(<StatisticsFilters period={period} pending={false} comparison={false} onApply={onApply} title="Filtros" />);

    expect(screen.getByRole("button", { name: "Últimos 30 días" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByLabelText("Ver por")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Mes pasado" }));
    expect(onApply).toHaveBeenCalledWith({ from: "2026-11-01T00:00:00-03:00", to: "2026-12-01T00:00:00-03:00", granularity: "week", comparePrevious: false });

    fireEvent.click(screen.getByRole("checkbox", { name: "Comparar con el período anterior" }));
    expect(onApply).toHaveBeenLastCalledWith({ from: period.from, to: period.to, granularity: "week", comparePrevious: true });
  });

  it("shows the date fields when choosing dates", () => {
    render(<StatisticsFilters period={period} pending={false} onApply={vi.fn()} title="Filtros" />);
    fireEvent.click(screen.getByRole("button", { name: "Elegir fechas" }));
    expect(screen.getByRole("button", { name: "Elegir fechas" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByLabelText("Ver por")).toBeInTheDocument();
  });
});
