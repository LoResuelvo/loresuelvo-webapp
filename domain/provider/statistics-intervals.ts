import type { StatisticsGranularity } from "./statistics-period";

const DAY_MILLISECONDS = 86400000;
const SHORTEST_WEEK_SHOWN_ON_ITS_OWN = 4;

interface StatisticsInterval {
  readonly from: string;
  readonly to: string;
}

function isShortWeek(interval: StatisticsInterval): boolean {
  const days = Math.ceil((Date.parse(interval.to) - Date.parse(interval.from)) / DAY_MILLISECONDS);
  return days < SHORTEST_WEEK_SHOWN_ON_ITS_OWN;
}

export function withShortEdgeWeeksMerged<T extends StatisticsInterval>(
  intervals: readonly T[],
  granularity: StatisticsGranularity,
  combine: (earlier: T, later: T) => T,
): readonly T[] {
  if (granularity !== "week" || intervals.length < 3) return intervals;
  let merged = [...intervals];
  if (isShortWeek(merged[0])) merged = [combine(merged[0], merged[1]), ...merged.slice(2)];
  const last = merged.length - 1;
  if (merged.length > 2 && isShortWeek(merged[last])) merged = [...merged.slice(0, last - 1), combine(merged[last - 1], merged[last])];
  return merged;
}
