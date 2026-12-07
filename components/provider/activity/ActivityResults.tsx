import Link from "next/link";
import type { ActivityComparison, ActivityMetric, ActivityResults as Results } from "@/domain/provider/activity";
import { t } from "@/infrastructure/i18n/translations";
import { ROUTES } from "@/lib/routes";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { statisticsSigned, statisticsSummaryMoney } from "../statistics/statistics-format";
import { activityRoundedMoney, activitySummaryMoney } from "./activity-format";

function changeText(metric: ActivityMetric, comparison: ActivityComparison): string | null {
  const { absolute } = comparison.changes[metric];
  if (absolute === null) return null;
  if (absolute === 0) return t.providerActivity.sameAsPrevious;
  const amount = metric === "agreedValueCents" || metric === "averageValueCents" ? statisticsSummaryMoney(absolute) : String(absolute);
  return t.providerActivity.changeVsPrevious(statisticsSigned(amount, absolute));
}

export function ActivityResults({ results, comparison }: { results: Results; comparison?: ActivityComparison }) {
  const labels = t.providerActivity;
  const highlights = [
    { key: "confirmedBookings", value: String(results.confirmedBookings) },
    { key: "reportedCompletions", value: String(results.reportedCompletions) },
    { key: "clientsServed", value: String(results.clientsServed) },
    { key: "agreedValueCents", value: activitySummaryMoney(results.agreedValueCents), help: labels.valueHelp },
  ] as const;
  const details = [
    { key: "fullyPaidWorkOrders", value: String(results.fullyPaidWorkOrders) },
    { key: "newClients", value: String(results.newClients) },
    { key: "returningClients", value: String(results.returningClients) },
    { key: "averageValueCents", value: activityRoundedMoney(results.averageValueCents) },
  ] as const;
  return (
    <section aria-labelledby="activity-results-title" className="space-y-4">
      <h2 id="activity-results-title" className="text-subtitle font-bold">{labels.results}</h2>
      <dl className="grid grid-cols-2 gap-y-5 border-y border-brand-line py-5 lg:grid-cols-4 lg:divide-x lg:divide-brand-line">
        {highlights.map(item => {
          const change = comparison ? changeText(item.key, comparison) : null;
          return (
            <div key={item.key} className="flex min-w-0 flex-col gap-1 pr-4 lg:px-5 lg:first:pl-0">
              <dt className="order-2 space-y-0.5 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  {labels[item.key]}
                  {"help" in item && <StatisticsInfoTip id={`activity-${item.key}-help`} text={item.help} />}
                </span>
                {item.key === "agreedValueCents" && (
                  <span className="block">
                    {labels.collectedNote} <Link href={ROUTES.provider.collections} className="font-medium text-brand-secondary underline underline-offset-2">{labels.collectedLink}</Link>
                  </span>
                )}
              </dt>
              <dd className="order-1 whitespace-nowrap font-heading text-2xl font-bold leading-tight tabular-nums tracking-tight text-brand-primary xl:text-3xl">{item.value}</dd>
              {change && <dd data-testid={`activity-${item.key}-change`} className="order-3 text-sm font-medium text-brand-primary">{change}</dd>}
            </div>
          );
        })}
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
