import { Fragment } from "react";
import type { StatisticsGranularity } from "@/domain/provider/statistics-period";
import { statisticsIntervalParts } from "./statistics-format";

export function StatisticsIntervalLabel({ from, to, granularity }: { from: string; to: string; granularity: StatisticsGranularity }) {
  return <>{statisticsIntervalParts(from, to, granularity).map((part, index) => <Fragment key={part}>{index > 0 && " "}<span className="whitespace-nowrap">{part}</span></Fragment>)}</>;
}
