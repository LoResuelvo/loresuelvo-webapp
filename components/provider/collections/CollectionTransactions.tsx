import type { CollectionPurpose, CollectionTransactions as Detail } from "@/domain/provider/collection-transactions";
import { Button } from "@/components/ui/button";
import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { statisticsSummaryMoney } from "../statistics/statistics-format";
import { CollectionTransactionTable } from "./CollectionTransactionTable";

export function CollectionTransactions({ detail, purpose, pending, onPurpose, onNextPage }: { detail: Detail; purpose?: CollectionPurpose; pending: boolean; onPurpose: (purpose?: CollectionPurpose) => void; onNextPage?: () => void }) {
  const labels = t.providerCollections;
  return <section aria-labelledby="collection-detail-title" className="space-y-3" aria-busy={pending}>
    <h2 id="collection-detail-title" className="text-subtitle font-bold">{labels.detail}</h2>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <label className="space-y-1">
        <span className="block text-sm font-medium text-foreground">{labels.purpose}</span>
        <select value={purpose ?? ""} disabled={pending} onChange={event => onPurpose(event.target.value === "booking_deposit" || event.target.value === "service_balance" ? event.target.value : undefined)} className="block h-11 min-w-40 rounded-lg border border-input bg-white px-3 text-base focus-visible:outline-2 focus-visible:outline-brand-secondary">
          <option value="">{labels.allPurposes}</option><option value="booking_deposit">{labels.booking_deposit}</option><option value="service_balance">{labels.service_balance}</option>
        </select>
      </label>
      {purpose && <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
        <span className="font-semibold tabular-nums text-brand-primary" data-testid="collection-detail-count">{detail.totalCount}</span>
        <span>{detail.totalCount === 1 ? labels.totalCountOne : labels.totalCountMany}</span>
        <span aria-hidden="true">·</span>
        <span className="font-semibold tabular-nums text-brand-primary" data-testid="collection-detail-amount">{statisticsSummaryMoney(detail.totalAmountCents)}</span>
        <span>{labels.totalAmountSuffix}</span>
        <StatisticsInfoTip id="collection-detail-help" text={labels.detailHelp} align="end" />
      </p>}
    </div>
    <CollectionTransactionTable transactions={detail.transactions} />
    {detail.nextCursor && onNextPage && (
      <div className="flex justify-center pt-2">
        <Button type="button" variant="outline" disabled={pending} onClick={onNextPage} className="h-11 w-full px-6 text-base sm:w-auto">{labels.nextPage}</Button>
      </div>
    )}
  </section>;
}
