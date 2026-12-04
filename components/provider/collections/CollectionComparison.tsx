import type { CollectionComparison as Comparison } from "@/domain/provider/collections";
import { t } from "@/infrastructure/i18n/translations";
import { statisticsMoney, statisticsRange } from "../statistics/statistics-format";

export function CollectionComparison({ comparison }: { comparison: Comparison }) {
  const labels = t.providerActivity;
  return <section aria-labelledby="collection-comparison-title" className="space-y-3">
    <h2 id="collection-comparison-title" className="text-lg font-semibold">{labels.comparison}</h2>
    <p className="text-sm text-muted-foreground">{labels.previousPeriod}: <span className="tabular-nums">{statisticsRange(comparison.period.from, comparison.period.to)}</span></p>
    <div tabIndex={0} role="region" aria-label={t.providerCollections.comparison} aria-describedby="collection-comparison-help" className="overflow-auto rounded-lg border border-brand-line bg-white focus-visible:outline-2 focus-visible:outline-brand-secondary">
      <table aria-label={t.providerCollections.comparison} className="w-full text-sm">
        <thead><tr className="bg-brand-neutral text-left">{[labels.metric, labels.previousValue, labels.absoluteChange, labels.percentageChange].map((label, index) => <th scope="col" className={`p-3 ${index > 0 ? "text-right" : ""}`} key={label}>{label}</th>)}</tr></thead>
        <tbody>{(["bookingDepositCents", "serviceBalanceCents", "totalCents"] as const).map(key => <tr key={key} className="border-t border-brand-line">
          <th scope="row" className="p-3 text-left font-normal">{t.providerCollections[key]}</th>
          <td className="p-3 text-right whitespace-nowrap tabular-nums">{statisticsMoney(comparison.results[key])}</td>
          <td className="p-3 text-right whitespace-nowrap tabular-nums">{statisticsMoney(comparison.changes[key].absolute)}</td>
          <td className="p-3 text-right whitespace-nowrap tabular-nums">{comparison.changes[key].percentage === null ? labels.unavailable : `${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(comparison.changes[key].percentage)} %`}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p id="collection-comparison-help" className="text-xs text-muted-foreground">{labels.percentageHelp}</p>
  </section>;
}
