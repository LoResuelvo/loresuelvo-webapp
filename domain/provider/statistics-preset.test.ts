import { describe, expect, it } from "vitest";
import { matchingStatisticsPreset, statisticsPresetDays, statisticsQueryForPreset } from "./statistics-query";

const now = new Date("2026-12-06T19:02:00Z");

describe("statistics period presets", () => {
  it("computes the days of each preset in Buenos Aires", () => {
    expect(statisticsPresetDays("last30", now)).toEqual({ fromDay: "2026-11-06", throughDay: "2026-12-06" });
    expect(statisticsPresetDays("thisMonth", now)).toEqual({ fromDay: "2026-12-01", throughDay: "2026-12-06" });
    expect(statisticsPresetDays("lastMonth", now)).toEqual({ fromDay: "2026-11-01", throughDay: "2026-11-30" });
    expect(statisticsPresetDays("thisYear", now)).toEqual({ fromDay: "2026-01-01", throughDay: "2026-12-06" });
  });

  it("groups the year by month and shorter periods by week", () => {
    expect(statisticsQueryForPreset("thisYear", now)).toEqual({ from: "2026-01-01T00:00:00-03:00", to: now.toISOString(), granularity: "month" });
    expect(statisticsQueryForPreset("lastMonth", now)).toEqual({ from: "2026-11-01T00:00:00-03:00", to: "2026-12-01T00:00:00-03:00", granularity: "week" });
  });

  it("recognizes a period that matches a preset", () => {
    expect(matchingStatisticsPreset("2026-11-01", "2026-11-30", now)).toBe("lastMonth");
    expect(matchingStatisticsPreset("2026-11-06", "2026-12-06", now)).toBe("last30");
    expect(matchingStatisticsPreset("2026-08-04", "2026-08-12", now)).toBeNull();
  });
});
