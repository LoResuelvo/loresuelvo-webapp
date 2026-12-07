import { describe, expect, it } from "vitest";
import { displayStatisticsDay, parseStatisticsDay, statisticsDate, statisticsDay, statisticsIntervalLabel, statisticsPercent, statisticsRoundedMoney, statisticsShortDay, statisticsSummaryMoney } from "./statistics-format";

describe("statistics date presentation", () => {
  it("uses explicit separators and 24-hour time in Buenos Aires", () => {
    expect(statisticsDate("2026-08-31T17:28:00Z")).toBe("31/8/26, 14:28");
    expect(statisticsDate("2026-09-01T03:00:00Z")).toBe("1/9/26, 00:00");
  });

  it("builds date input values from the Buenos Aires calendar day", () => {
    expect(statisticsDay("2026-09-01T02:59:59Z")).toBe("2026-08-31");
    expect(statisticsDay("2026-09-01T03:00:00Z")).toBe("2026-09-01");
  });

  it("parses dd/mm/aaaa, ddmmaaaa and aaaa-mm-dd into calendar days", () => {
    expect(parseStatisticsDay("04/08/2026")).toBe("2026-08-04");
    expect(parseStatisticsDay("4/8/2026")).toBe("2026-08-04");
    expect(parseStatisticsDay("04082026")).toBe("2026-08-04");
    expect(parseStatisticsDay("2026-08-04")).toBe("2026-08-04");
    expect(parseStatisticsDay("31/02/2026")).toBeNull();
    expect(parseStatisticsDay("04/08/26")).toBeNull();
    expect(parseStatisticsDay("")).toBeNull();
  });

  it("shows calendar days as dd/mm/aaaa and leaves other text untouched", () => {
    expect(displayStatisticsDay("2026-08-04")).toBe("04/08/2026");
    expect(displayStatisticsDay("04/08")).toBe("04/08");
  });

  it("formats summary amounts, rounded averages, percentages and short days", () => {
    expect(statisticsSummaryMoney(12000000)).toBe("$\u00a0120.000");
    expect(statisticsSummaryMoney(1200001)).toBe("$\u00a012.000,01");
    expect(statisticsRoundedMoney(6216667)).toBe("$\u00a062.167");
    expect(statisticsPercent(88.89)).toBe("89 %");
    expect(statisticsShortDay("2026-08-31T00:00:00-03:00")).toBe("31/8/26");
  });

  it("names each interval by its days or month", () => {
    expect(statisticsIntervalLabel("2026-08-04T00:00:00-03:00", "2026-08-10T00:00:00-03:00", "week")).toBe("Del 4/8 al 9/8");
    expect(statisticsIntervalLabel("2026-09-01T00:00:00-03:00", "2026-10-01T00:00:00-03:00", "month")).toBe("Septiembre 2026");
    expect(statisticsIntervalLabel("2026-08-04T00:00:00-03:00", "2026-08-05T00:00:00-03:00", "day")).toBe("Mar 04/08");
  });
});
