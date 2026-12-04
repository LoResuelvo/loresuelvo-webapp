import type { CollectionTransaction } from "@/domain/provider/collection-transactions";
import { t } from "@/infrastructure/i18n/translations";
import { statisticsDate, statisticsMoney } from "../statistics/statistics-format";

export function CollectionTransactionTable({ transactions }: { transactions: readonly CollectionTransaction[] }) {
  const labels = t.providerCollections;
  if (transactions.length === 0) {
    return <div tabIndex={0} role="region" aria-label={labels.transactions} className="rounded-lg border border-brand-line bg-white p-6 text-center text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-brand-secondary">
      <p>{labels.emptyTransactions}</p>
    </div>;
  }
  return <div tabIndex={0} role="region" aria-label={labels.transactions} className="overflow-auto rounded-lg border border-brand-line bg-white focus-visible:outline-2 focus-visible:outline-brand-secondary">
    <table aria-label={labels.transactions} className="w-full text-sm">
      <thead><tr className="bg-brand-neutral text-left">{[labels.verifiedOn, labels.purpose, labels.sellerAmount, labels.proposal, labels.workOrder].map(label => <th scope="col" className={`p-3 ${label === labels.sellerAmount ? "text-right" : ""}`} key={label}>{label}</th>)}</tr></thead>
      <tbody>{transactions.map(transaction => <tr key={transaction.id} className="border-t border-brand-line">
        <th scope="row" className="p-3 text-left font-normal whitespace-nowrap tabular-nums">{statisticsDate(transaction.verifiedOn)}</th>
        <td className="p-3">{labels[transaction.purpose]}</td><td className="p-3 text-right whitespace-nowrap tabular-nums">{statisticsMoney(transaction.sellerAmountCents)}</td>
        <td className="p-3 tabular-nums">{transaction.serviceProposalId}</td><td className="p-3 tabular-nums">{transaction.workOrderId}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}
