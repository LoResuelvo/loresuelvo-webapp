import type { ActivityInterval } from "@/domain/provider/activity";
import type { StatisticsGranularity } from "@/domain/provider/statistics-period";
import { t } from "@/infrastructure/i18n/translations";
import { statisticsRange } from "../statistics/statistics-format";
import { StatisticsIntervalLabel } from "../statistics/StatisticsIntervalLabel";

const columns = [
  { key: "confirmedBookings", color: "bg-brand-primary" },
  { key: "reportedCompletions", color: "bg-[#147560]" },
  { key: "fullyPaidWorkOrders", color: "bg-[#A8842A]" },
] as const;

export function ActivityEvolution({ intervals, granularity }: { intervals: readonly ActivityInterval[]; granularity: StatisticsGranularity }) {
  const labels = t.providerActivity;
  const max = Math.max(1, ...intervals.flatMap(interval => columns.map(column => interval[column.key])));
  return (
    <section className="min-w-0 space-y-3" aria-labelledby="activity-evolution-title">
      <h2 id="activity-evolution-title" className="text-subtitle font-bold">{labels.evolution}</h2>
      <div className="rounded-lg border border-brand-line bg-white">
        <table className="w-full table-fixed text-sm">
          <caption className="sr-only">{labels.evolution}</caption>
          <colgroup>
            <col className="w-20 sm:w-40" />
            {columns.map(column => <col key={column.key} />)}
          </colgroup>
          <thead className="text-left text-muted-foreground">
            <tr>
              <th scope="col" className="px-2 py-3 font-medium sm:px-4">{labels.interval}</th>
              {columns.map(column => <th key={column.key} scope="col" className="px-2 py-3 text-xs font-medium sm:px-4 sm:text-sm">{labels.evolutionColumns[column.key]}</th>)}
            </tr>
          </thead>
          <tbody>
            {intervals.map(interval => (
              <tr key={interval.from} className="border-t border-brand-line">
                <th scope="row" title={statisticsRange(interval.from, interval.to)} className="px-2 py-3 text-left font-normal sm:whitespace-nowrap sm:px-4"><StatisticsIntervalLabel from={interval.from} to={interval.to} granularity={granularity} /></th>
                {columns.map(column => {
                  const value = interval[column.key];
                  return (
                    <td key={column.key} className="px-2 py-3 sm:px-4">
                      <div className="flex items-center gap-2">
                        <span className={`w-5 shrink-0 text-base tabular-nums ${value === 0 ? "text-muted-foreground" : "font-semibold text-brand-primary"}`}>{value}</span>
                        {value > 0 && <span aria-hidden="true" className={`h-2.5 rounded-full ${column.color}`} style={{ width: `${(value / max) * 100}%` }} />}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
