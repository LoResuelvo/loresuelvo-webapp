import { describe, expect, it } from "vitest";
import { withShortEdgeWeeksMerged } from "./statistics-intervals";

interface CountedInterval {
  readonly from: string;
  readonly to: string;
  readonly count: number;
}

const combine = (earlier: CountedInterval, later: CountedInterval): CountedInterval => ({
  from: earlier.from,
  to: later.to,
  count: earlier.count + later.count,
});

const week = (from: string, to: string, count: number): CountedInterval => ({ from, to, count });

describe("withShortEdgeWeeksMerged", () => {
  it("joins a single leading day and a short trailing week into their neighbours", () => {
    const intervals = [
      week("2026-11-08T03:00:00Z", "2026-11-09T03:00:00Z", 0),
      week("2026-11-09T03:00:00Z", "2026-11-16T03:00:00Z", 3),
      week("2026-11-16T03:00:00Z", "2026-11-23T03:00:00Z", 2),
      week("2026-11-23T03:00:00Z", "2026-11-30T03:00:00Z", 7),
      week("2026-11-30T03:00:00Z", "2026-12-01T03:00:00Z", 4),
    ];

    expect(withShortEdgeWeeksMerged(intervals, "week", combine)).toEqual([
      week("2026-11-08T03:00:00Z", "2026-11-16T03:00:00Z", 3),
      week("2026-11-16T03:00:00Z", "2026-11-23T03:00:00Z", 2),
      week("2026-11-23T03:00:00Z", "2026-12-01T03:00:00Z", 11),
    ]);
  });

  it("keeps edge weeks of four days or more on their own", () => {
    const intervals = [
      week("2026-11-12T03:00:00Z", "2026-11-16T03:00:00Z", 1),
      week("2026-11-16T03:00:00Z", "2026-11-23T03:00:00Z", 2),
      week("2026-11-23T03:00:00Z", "2026-11-27T03:00:00Z", 3),
    ];

    expect(withShortEdgeWeeksMerged(intervals, "week", combine)).toEqual(intervals);
  });

  it("leaves daily and monthly series untouched", () => {
    const intervals = [
      week("2026-11-01T03:00:00Z", "2026-11-02T03:00:00Z", 1),
      week("2026-11-02T03:00:00Z", "2026-11-03T03:00:00Z", 2),
      week("2026-11-03T03:00:00Z", "2026-11-04T03:00:00Z", 3),
    ];

    expect(withShortEdgeWeeksMerged(intervals, "day", combine)).toEqual(intervals);
    expect(withShortEdgeWeeksMerged(intervals, "month", combine)).toEqual(intervals);
  });
});
