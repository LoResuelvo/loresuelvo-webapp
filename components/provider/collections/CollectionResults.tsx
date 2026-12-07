import type { CollectionAmounts } from "@/domain/provider/collections";
import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { statisticsSummaryMoney } from "../statistics/statistics-format";

export function CollectionResults({ results }: { results: CollectionAmounts }) {
  const labels = t.providerCollections;
  return <section aria-labelledby="collection-results-title" className="space-y-4">
    <div className="flex items-center gap-1">
      <h2 id="collection-results-title" className="text-subtitle font-bold">{labels.results}</h2>
      <StatisticsInfoTip id="collection-results-help" text={labels.valueHelp} />
    </div>
    <dl className="grid gap-y-5 border-y border-brand-line py-5 sm:grid-cols-[1.4fr_1fr_1fr] sm:items-end sm:divide-x sm:divide-brand-line">
      <div className="flex min-w-0 flex-col gap-1 sm:pr-5">
        <dt className="order-2 font-medium text-foreground">{labels.totalCents}</dt>
        <dd className="order-1 whitespace-nowrap font-heading text-3xl font-bold leading-tight tracking-tight tabular-nums text-brand-secondary xl:text-4xl">{statisticsSummaryMoney(results.totalCents)}</dd>
      </div>
      <div className="grid grid-cols-2 gap-x-5 sm:contents">
        {(["bookingDepositCents", "serviceBalanceCents"] as const).map(key => <div key={key} className="flex min-w-0 flex-col gap-1 sm:px-5">
          <dt className="order-2 text-sm text-muted-foreground">{labels[key]}</dt>
          <dd className="order-1 whitespace-nowrap font-heading text-xl font-bold leading-tight tabular-nums text-brand-primary xl:text-2xl">{statisticsSummaryMoney(results[key])}</dd>
        </div>)}
      </div>
    </dl>
  </section>;
}
