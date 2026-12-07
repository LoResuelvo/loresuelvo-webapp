import type { ActivityComparison as Comparison, ActivityMetric } from "@/domain/provider/activity";
import { t } from "@/infrastructure/i18n/translations";
import { statisticsLastDay, statisticsPercent, statisticsSigned, statisticsShortDay, statisticsSummaryMoney } from "../statistics/statistics-format";

const metrics: ActivityMetric[] = ["confirmedBookings", "reportedCompletions", "fullyPaidWorkOrders", "clientsServed", "newClients", "returningClients", "agreedValueCents", "averageValueCents"];

function value(metric: ActivityMetric, amount: number | null): string {
  if (metric === "agreedValueCents" || metric === "averageValueCents") return statisticsSummaryMoney(amount);
  return amount === null ? t.providerActivity.unavailable : String(amount);
}

export function ActivityComparison({ comparison }: { comparison: Comparison }) {
  const labels = t.providerActivity;
  return (
    <section aria-labelledby="activity-comparison-title" className="space-y-3 min-w-0">
      <h2 id="activity-comparison-title" className="text-subtitle font-bold">{labels.comparison}</h2>
      <p className="text-sm text-muted-foreground">{labels.previousPeriod}: <span className="tabular-nums">{statisticsShortDay(comparison.period.from)} – {statisticsLastDay(comparison.period.to)}</span></p>
      <details className="rounded-lg border border-brand-line bg-white">
      <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-secondary">{labels.showComparison}</summary>
      <div role="region" aria-label={labels.comparison} tabIndex={0} aria-describedby="activity-comparison-help" className="overflow-x-auto border-t border-brand-line focus-visible:outline-2 focus-visible:outline-brand-secondary">
        <table className="w-full text-sm">
          <caption className="sr-only">{labels.comparison}</caption>
          <thead className="bg-brand-neutral text-left"><tr>{[labels.metric, labels.previousValue, labels.absoluteChange, labels.percentageChange].map((label, index) => <th key={label} scope="col" className={`p-3 ${index > 0 ? "text-right" : ""}`}>{label}</th>)}</tr></thead>
          <tbody>{metrics.map(metric => <tr key={metric} className="border-t border-border">
            <th scope="row" className="p-3 text-left font-normal">{labels[metric]}</th>
            <td className="p-3 text-right whitespace-nowrap tabular-nums">{value(metric, comparison.results[metric])}</td>
            <td className="p-3 text-right whitespace-nowrap tabular-nums">{statisticsSigned(value(metric, comparison.changes[metric].absolute), comparison.changes[metric].absolute)}</td>
            <td className="p-3 text-right whitespace-nowrap tabular-nums">{statisticsSigned(statisticsPercent(comparison.changes[metric].percentage), comparison.changes[metric].percentage)}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p id="activity-comparison-help" className="border-t border-brand-line px-4 py-3 text-xs text-muted-foreground">{labels.percentageHelp}</p>
      </details>
    </section>
  );
}
