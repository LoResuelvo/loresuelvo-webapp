import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "./StatisticsInfoTip";
import { statisticsRange, statisticsLastDay, statisticsShortDay } from "./statistics-format";

interface StatisticsPeriodLineProps {
  readonly from: string;
  readonly to: string;
  readonly periodTestId: string;
  readonly help?: string;
}

export function StatisticsPeriodLine({ from, to, periodTestId, help }: StatisticsPeriodLineProps) {
  const tipId = `${periodTestId}-help`;
  return (
    <section aria-label={t.providerActivity.period} className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
      <h2 className="sr-only">{t.providerActivity.period}</h2>
      <p data-testid={periodTestId} title={statisticsRange(from, to)} className="min-w-0 break-words tabular-nums">
        {statisticsShortDay(from)} – {statisticsLastDay(to)}
      </p>
      <StatisticsInfoTip id={tipId} text={`${statisticsRange(from, to)}. ${t.providerActivity.periodBoundsHelp}${help ? ` ${help}` : ""}`} />
    </section>
  );
}
