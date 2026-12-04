import type { ProviderCollections } from "@/domain/provider/collections";
import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { statisticsSummaryMoney } from "../statistics/statistics-format";

export function CollectionPending({ pending }: { pending: ProviderCollections["currentPending"] }) {
  const labels = t.providerCollections;
  return <section aria-labelledby="collection-pending-title" className="space-y-3">
    <div className="flex items-center gap-1">
      <h2 id="collection-pending-title" className="text-lg font-semibold">{labels.pending}</h2>
      <StatisticsInfoTip id="collection-pending-help" text={labels.pendingHelp} />
    </div>
    <ul className="divide-y divide-brand-line border-y border-brand-line">
      {(["scheduled", "awaitingPayment"] as const).map(key => {
        const { orders, amountCents } = pending[key];
        return <li key={key} className="py-3">
          <h3 className="sr-only">{labels[key]}</h3>
          <dl className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
            <div className="flex items-baseline gap-1.5">
              <dt className="order-2 text-sm text-muted-foreground">{orders === 1 ? labels[`${key}One`] : labels[`${key}Many`]}</dt>
              <dd className="order-1 font-heading text-xl font-bold tabular-nums text-brand-primary">{orders}</dd>
            </div>
            <span aria-hidden="true" className="text-muted-foreground/70">·</span>
            <div className="flex items-baseline gap-1.5">
              <dt className="order-2 text-sm text-muted-foreground">{labels.amountSuffix}</dt>
              <dd className="order-1 font-heading text-xl font-bold tabular-nums text-brand-primary">{statisticsSummaryMoney(amountCents)}</dd>
            </div>
          </dl>
        </li>;
      })}
    </ul>
  </section>;
}
