import type { ActivityResults as Results } from "@/domain/provider/activity";
import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { activityRoundedMoney, activitySummaryMoney } from "./activity-format";

export function ActivityResults({ results }: { results: Results }) {
  const labels = t.providerActivity;
  const highlights = [
    { key: "confirmedBookings", value: String(results.confirmedBookings) },
    { key: "reportedCompletions", value: String(results.reportedCompletions) },
    { key: "agreedValueCents", value: activitySummaryMoney(results.agreedValueCents), help: labels.valueHelp },
    { key: "clientsServed", value: String(results.clientsServed) },
  ] as const;
  const details = [
    { key: "fullyPaidWorkOrders", value: String(results.fullyPaidWorkOrders) },
    { key: "newClients", value: String(results.newClients) },
    { key: "returningClients", value: String(results.returningClients) },
    { key: "averageValueCents", value: activityRoundedMoney(results.averageValueCents) },
  ] as const;
  return (
    <section aria-labelledby="activity-results-title" className="space-y-4">
      <h2 id="activity-results-title" className="text-lg font-semibold">{labels.results}</h2>
      <dl className="grid grid-cols-2 gap-y-5 border-y border-brand-line py-5 lg:grid-cols-4 lg:divide-x lg:divide-brand-line">
        {highlights.map(item => (
          <div key={item.key} className="flex min-w-0 flex-col gap-1 pr-4 lg:px-5 lg:first:pl-0">
            <dt className="order-2 flex items-center gap-1 text-sm text-muted-foreground">
              {labels[item.key]}
              {"help" in item && <StatisticsInfoTip id={`activity-${item.key}-help`} text={item.help} />}
            </dt>
            <dd className="order-1 break-words font-heading text-3xl font-bold leading-tight tabular-nums tracking-tight text-brand-primary">{item.value}</dd>
          </div>
        ))}
      </dl>
      <dl aria-label={labels.otherResults} className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
        {details.map(item => (
          <div key={item.key} className="flex min-w-0 items-baseline justify-between gap-3 border-b border-dashed border-brand-line pb-1">
            <dt className="text-muted-foreground">{labels[item.key]}</dt>
            <dd className="font-semibold tabular-nums text-brand-primary">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
