import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "./StatisticsInfoTip";
import { statisticsDate, statisticsRange, statisticsShortDay } from "./statistics-format";

interface StatisticsPeriodLineProps {
  readonly from: string;
  readonly to: string;
  readonly updatedAt: string;
  readonly periodTestId: string;
  readonly updatedTestId?: string;
  readonly updatedLabel?: string;
  /** Extra explanation added to the ⓘ next to the range. */
  readonly help?: string;
}

/** Discreet one-line summary of the queried period: "1/8/26 – 31/8/26 · actualizado 31/8/26, 09:30". */
export function StatisticsPeriodLine({ from, to, updatedAt, periodTestId, updatedTestId, updatedLabel = t.providerActivity.updatedAt, help }: StatisticsPeriodLineProps) {
  const tipId = `${periodTestId}-help`;
  return (
    <section aria-label={t.providerActivity.period} className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
      <h2 className="sr-only">{t.providerActivity.period}</h2>
      <p data-testid={periodTestId} title={statisticsRange(from, to)} className="min-w-0 break-words tabular-nums">
        {statisticsShortDay(from)} – {statisticsShortDay(to)}
      </p>
      <StatisticsInfoTip id={tipId} text={`${statisticsRange(from, to)}. ${t.providerActivity.periodBoundsHelp}${help ? ` ${help}` : ""}`} />
      <span aria-hidden="true">·</span>
      <p data-testid={updatedTestId} className="tabular-nums text-muted-foreground">
        {updatedLabel} {statisticsDate(updatedAt)}
      </p>
    </section>
  );
}
