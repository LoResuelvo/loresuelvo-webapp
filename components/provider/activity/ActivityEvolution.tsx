import type { ActivityInterval } from "@/domain/provider/activity";
import { t } from "@/infrastructure/i18n/translations";
import { activityRange } from "./activity-format";
import { ActivityEvolutionChart } from "./ActivityEvolutionChart";

export function ActivityEvolution({ intervals }: { intervals: readonly ActivityInterval[] }) {
  const labels = t.providerActivity;
  return (
    <section className="min-w-0 space-y-3" aria-labelledby="activity-evolution-title">
      <h2 id="activity-evolution-title" className="text-lg font-semibold">{labels.evolution}</h2>
      <ActivityEvolutionChart intervals={intervals} />
      <div className="max-h-96 overflow-auto rounded-lg border border-brand-line bg-white focus-visible:outline-2 focus-visible:outline-brand-secondary" tabIndex={0} role="region" aria-label={labels.evolution}>
        <table className="w-full text-sm">
          <caption className="sr-only">{labels.evolution}</caption>
          <thead className="sticky top-0 bg-brand-neutral text-left"><tr>
            {[labels.interval, labels.confirmedBookings, labels.reportedCompletions, labels.fullyPaidWorkOrders].map(label => <th key={label} scope="col" className="px-4 py-3">{label}</th>)}
          </tr></thead>
          <tbody>{intervals.map(interval => <tr key={interval.from} className="border-t border-border">
            <th scope="row" className="px-4 py-3 text-left font-normal whitespace-nowrap">{activityRange(interval.from, interval.to)}</th>
            <td className="px-4 py-3 tabular-nums">{interval.confirmedBookings}</td>
            <td className="px-4 py-3 tabular-nums">{interval.reportedCompletions}</td>
            <td className="px-4 py-3 tabular-nums">{interval.fullyPaidWorkOrders}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}
