import type { ProviderCollections } from "@/domain/provider/collections";
import type { StatisticsGranularity } from "@/domain/provider/statistics-period";
import { t } from "@/infrastructure/i18n/translations";
import { statisticsRange, statisticsSummaryMoney } from "../statistics/statistics-format";
import { StatisticsIntervalLabel } from "../statistics/StatisticsIntervalLabel";

export function CollectionEvolution({ intervals, granularity }: { intervals: ProviderCollections["evolution"]; granularity: StatisticsGranularity }) {
  const labels = t.providerCollections;
  const max = Math.max(1, ...intervals.map(interval => interval.totalCents));
  return <section className="min-w-0 space-y-3" aria-labelledby="collection-evolution-title">
    <h2 id="collection-evolution-title" className="text-subtitle font-bold">{labels.evolution}</h2>
    <div className="rounded-lg border border-brand-line bg-white">
      <table className="w-full table-fixed text-sm">
        <caption className="sr-only">{labels.evolution}</caption>
        <colgroup>
          <col className="w-24 sm:w-40" />
          <col />
        </colgroup>
        <thead className="text-left text-muted-foreground">
          <tr>
            <th scope="col" className="px-3 py-3 font-medium sm:px-4">{t.providerActivity.interval}</th>
            <th scope="col" className="px-3 py-3 font-medium sm:px-4">{labels.totalCents}</th>
          </tr>
        </thead>
        <tbody>
          {intervals.map(interval => {
            const total = interval.totalCents;
            return <tr key={interval.from} className="border-t border-brand-line">
              <th scope="row" title={statisticsRange(interval.from, interval.to)} className="px-3 py-3 text-left align-top font-normal sm:whitespace-nowrap sm:px-4"><StatisticsIntervalLabel from={interval.from} to={interval.to} granularity={granularity} /></th>
              <td className="px-3 py-3 sm:px-4">
                <div className="flex items-center gap-3">
                  <span className={`w-24 shrink-0 whitespace-nowrap text-base tabular-nums ${total === 0 ? "text-muted-foreground" : "font-semibold text-brand-primary"}`}>{statisticsSummaryMoney(total)}</span>
                  {total > 0 && <span aria-hidden="true" className="h-2.5 rounded-full bg-brand-secondary" style={{ width: `${(total / max) * 100}%` }} />}
                </div>
                {total > 0 && <p className="mt-1 text-xs text-muted-foreground tabular-nums sm:text-sm">{(["bookingDepositCents", "serviceBalanceCents"] as const).filter(key => interval[key] > 0).map(key => labels.breakdownPart(labels[key], statisticsSummaryMoney(interval[key]))).join(" · ")}</p>}
              </td>
            </tr>;
          })}
        </tbody>
      </table>
    </div>
  </section>;
}
