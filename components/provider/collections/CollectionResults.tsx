import type { CollectionAmounts } from "@/domain/provider/collections";
import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { statisticsSummaryMoney } from "../statistics/statistics-format";

export function CollectionResults({ results }: { results: CollectionAmounts }) {
  const labels = t.providerCollections;
  return <section aria-labelledby="collection-results-title" className="space-y-4">
    <div className="flex items-center gap-1">
      <h2 id="collection-results-title" className="text-lg font-semibold">{labels.results}</h2>
      <StatisticsInfoTip id="collection-results-help" text={labels.valueHelp} />
    </div>
    <dl className="grid gap-y-5 border-y border-brand-line py-5 sm:grid-cols-3 sm:divide-x sm:divide-brand-line">
      {(["bookingDepositCents", "serviceBalanceCents", "totalCents"] as const).map(key => <div key={key} className="flex min-w-0 flex-col gap-1 sm:px-5 sm:first:pl-0">
        <dt className="order-2 text-sm text-muted-foreground">{labels[key]}</dt>
        <dd className={`order-1 break-words font-heading text-3xl font-bold leading-tight tabular-nums tracking-tight ${key === "totalCents" ? "text-brand-secondary" : "text-brand-primary"}`}>{statisticsSummaryMoney(results[key])}</dd>
      </div>)}
    </dl>
  </section>;
}
