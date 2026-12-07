import type { CollectionTransaction } from "@/domain/provider/collection-transactions";
import { t } from "@/infrastructure/i18n/translations";
import { statisticsShortDay, statisticsSummaryMoney } from "../statistics/statistics-format";
import { usePerformanceJobLabel } from "../statistics/PerformanceJobs";

export function CollectionTransactionTable({ transactions }: { transactions: readonly CollectionTransaction[] }) {
  const labels = t.providerCollections;
  const jobLabel = usePerformanceJobLabel();
  if (transactions.length === 0) {
    return <div tabIndex={0} role="region" aria-label={labels.transactions} className="rounded-lg border border-brand-line bg-white p-6 text-center text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-brand-secondary">
      <p>{labels.emptyTransactions}</p>
    </div>;
  }
  return <>
    <ul aria-label={labels.transactions} className="divide-y divide-brand-line rounded-lg border border-brand-line bg-white sm:hidden">
      {transactions.map(transaction => <li key={transaction.id} className="space-y-1 px-4 py-3">
        <p className="font-medium text-brand-primary">{jobLabel(transaction.workOrderId, labels.jobFallback(transaction.workOrderId))}</p>
        <p className="flex items-baseline justify-between gap-3 text-sm text-muted-foreground">
          <span className="tabular-nums">{labels.collectedOn(statisticsShortDay(transaction.verifiedOn))} · {labels[transaction.purpose]}</span>
          <span className="whitespace-nowrap text-base font-semibold tabular-nums text-brand-primary">{statisticsSummaryMoney(transaction.sellerAmountCents)}</span>
        </p>
      </li>)}
    </ul>
    <div tabIndex={0} role="region" aria-label={labels.transactions} className="hidden overflow-auto rounded-lg border border-brand-line bg-white focus-visible:outline-2 focus-visible:outline-brand-secondary sm:block">
      <table aria-label={labels.transactions} className="w-full text-sm">
        <thead><tr className="bg-brand-neutral text-left">
          <th scope="col" className="whitespace-nowrap p-3">{labels.verifiedOn}</th>
          <th scope="col" className="whitespace-nowrap p-3">{labels.job}</th>
          <th scope="col" className="whitespace-nowrap p-3">{labels.purpose}</th>
          <th scope="col" className="whitespace-nowrap p-3 text-right">{labels.sellerAmount}</th>
        </tr></thead>
        <tbody>{transactions.map(transaction => <tr key={transaction.id} className="border-t border-brand-line">
          <th scope="row" className="p-3 text-left font-normal whitespace-nowrap tabular-nums">{statisticsShortDay(transaction.verifiedOn)}</th>
          <td className="p-3" data-proposal-id={transaction.serviceProposalId} data-work-order-id={transaction.workOrderId}>{jobLabel(transaction.workOrderId, labels.jobFallback(transaction.workOrderId))}</td>
          <td className="p-3">{labels[transaction.purpose]}</td>
          <td className="p-3 text-right whitespace-nowrap font-semibold tabular-nums text-brand-primary">{statisticsSummaryMoney(transaction.sellerAmountCents)}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </>;
}
