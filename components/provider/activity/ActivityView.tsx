import Link from "next/link";
import { activityEvolution, type ProviderActivity } from "@/domain/provider/activity";
import { t } from "@/infrastructure/i18n/translations";
import { ROUTES } from "@/lib/routes";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { StatisticsPeriodLine } from "../statistics/StatisticsPeriodLine";
import { ActivityResults } from "./ActivityResults";
import { ActivityEvolution } from "./ActivityEvolution";
import { ActivityComparison } from "./ActivityComparison";

const pendingLinks = {
  requests: ROUTES.provider.home,
  scheduledOrders: `${ROUTES.provider.jobs}?tab=agenda`,
  awaitingPaymentOrders: `${ROUTES.provider.jobs}?tab=to_close`,
} as const;

export function ActivityView({ activity }: { activity: ProviderActivity }) {
  const labels = t.providerActivity;
  return (
    <div className="min-w-0 space-y-8">
      <StatisticsPeriodLine from={activity.period.from} to={activity.period.to} periodTestId="activity-period" />
      <ActivityResults results={activity.results} comparison={activity.comparison} />
      {activity.comparison && <ActivityComparison comparison={activity.comparison} />}
      <ActivityEvolution intervals={activityEvolution(activity)} granularity={activity.period.granularity} />
      <section aria-labelledby="activity-pending-title" className="space-y-3">
        <div className="flex items-center gap-1">
          <h2 id="activity-pending-title" className="text-subtitle font-bold">{labels.pending}</h2>
          <StatisticsInfoTip id="activity-pending-help" text={labels.pendingHelp} />
        </div>
        <dl className="grid gap-3 sm:grid-cols-3">
          {(["requests", "scheduledOrders", "awaitingPaymentOrders"] as const).map(key => (
            <div key={key} className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-brand-line bg-white px-4 py-3">
              <div className="flex min-w-0 items-baseline gap-2">
                <dt className="order-2 text-sm text-muted-foreground">{labels[key]}</dt>
                <dd className="order-1 font-heading text-2xl font-bold tabular-nums text-brand-primary">{activity.currentPending[key]}</dd>
              </div>
              <Link href={pendingLinks[key]} aria-label={`${labels.pendingLink}: ${labels[key]}`} className="shrink-0 text-sm font-medium text-brand-secondary underline underline-offset-2">{labels.pendingLink}</Link>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
