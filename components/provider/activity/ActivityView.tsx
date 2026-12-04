import type { ProviderActivity } from "@/domain/provider/activity";
import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { StatisticsPeriodLine } from "../statistics/StatisticsPeriodLine";
import { ActivityResults } from "./ActivityResults";
import { ActivityEvolution } from "./ActivityEvolution";
import { ActivityComparison } from "./ActivityComparison";

export function ActivityView({ activity }: { activity: ProviderActivity }) {
  const labels = t.providerActivity;
  return (
    <div className="min-w-0 space-y-8">
      <StatisticsPeriodLine from={activity.period.from} to={activity.period.to} updatedAt={activity.calculatedAt} periodTestId="activity-period" />
      <ActivityResults results={activity.results} />
      <ActivityEvolution intervals={activity.evolution} />
      {activity.comparison && <ActivityComparison comparison={activity.comparison} />}
      <section aria-labelledby="activity-pending-title" className="space-y-3">
        <div className="flex items-center gap-1">
          <h2 id="activity-pending-title" className="text-lg font-semibold">{labels.pending}</h2>
          <StatisticsInfoTip id="activity-pending-help" text={labels.pendingHelp} />
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          {(["requests", "scheduledOrders", "awaitingPaymentOrders"] as const).map(key => (
            <div key={key} className="flex min-w-0 items-baseline gap-2">
              <dt className="order-2 text-sm text-muted-foreground">{labels[key]}</dt>
              <dd className="order-1 font-heading text-2xl font-bold tabular-nums text-brand-primary">{activity.currentPending[key]}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
