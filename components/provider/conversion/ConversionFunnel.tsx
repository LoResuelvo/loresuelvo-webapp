import type { ProviderConversion, ConversionRatio } from "@/domain/provider/conversion";
import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { StatisticsPeriodLine } from "../statistics/StatisticsPeriodLine";
import { formatConversionPercentage, formatConversionRatio } from "./conversion-format";
import { ConversionRequestsSection } from "./ConversionRequestsSection";

interface StageRate {
  readonly ratio: ConversionRatio;
  readonly noun: string;
}

interface FunnelStageProps {
  readonly title: string;
  readonly count: number;
  readonly testId: string;
  /** Share of the bar, relative to the issued proposals. */
  readonly width: number;
  readonly final?: boolean;
  readonly cohortRate?: StageRate;
  readonly previousStageRate?: StageRate;
}

function FunnelStage({ title, count, testId, width, final, cohortRate, previousStageRate }: FunnelStageProps) {
  const labels = t.providerConversion;
  const barLabel = [
    `${title}: ${count}`,
    cohortRate && `${formatConversionRatio(cohortRate.ratio, cohortRate.noun)} ${labels.cohortRate}`,
    previousStageRate && `${formatConversionRatio(previousStageRate.ratio, previousStageRate.noun)} ${labels.previousStageRate}`,
  ].filter(Boolean).join(". ");

  return (
    <li data-testid={testId} className="min-w-0 space-y-1.5">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="text-sm font-medium text-foreground">{title}</h3>
        <p className="flex items-baseline gap-2 text-sm text-muted-foreground">
          <span className="font-heading text-xl font-bold tabular-nums text-brand-primary">{count}</span>
          {cohortRate && (
            <span className="tabular-nums">
              {cohortRate.ratio.percentage === null
                ? labels.unavailable
                : `${formatConversionPercentage(cohortRate.ratio.percentage)} ${labels.cohortRate}`}
            </span>
          )}
        </p>
      </div>
      <div role="img" aria-label={barLabel} className="h-6 w-full overflow-hidden rounded bg-brand-neutral">
        <div
          className={`h-full rounded ${final ? "bg-brand-secondary" : "bg-brand-primary"}`}
          style={{ width: `${count > 0 ? Math.max(1, Math.min(100, width)) : 0}%` }}
        />
      </div>
      {previousStageRate && (
        <p className="text-xs tabular-nums text-muted-foreground">
          {formatConversionPercentage(previousStageRate.ratio.percentage)} {labels.previousStageRate}
        </p>
      )}
    </li>
  );
}

export function ConversionFunnel({ data }: { readonly data: ProviderConversion }) {
  const labels = t.providerConversion;
  const { stages, rates, uncontracted } = data.proposals;
  const share = (value: number) => (stages.issued > 0 ? (value / stages.issued) * 100 : 0);

  return (
    <div className="min-w-0 space-y-8">
      <StatisticsPeriodLine
        from={data.period.from}
        to={data.period.to}
        updatedAt={data.observedAt}
        updatedLabel={labels.observedAt}
        periodTestId="conversion-period"
        updatedTestId="conversion-observed-at"
      />

      <section aria-labelledby="conversion-funnel-title" className="space-y-4">
        <div className="flex items-center gap-1">
          <h2 id="conversion-funnel-title" className="text-lg font-semibold">{labels.funnelTitle}</h2>
          <StatisticsInfoTip id="conversion-cohort-help" text={labels.cohortHelp} />
        </div>
        <ol className="max-w-3xl space-y-4">
          <FunnelStage title={labels.issued} count={stages.issued} testId="funnel-stage-issued" width={100} />
          <FunnelStage
            title={labels.contracted}
            count={stages.contracted}
            testId="funnel-stage-contracted"
            width={share(stages.contracted)}
            cohortRate={{ ratio: rates.contracted.cohort, noun: labels.issuedNoun }}
            previousStageRate={{ ratio: rates.contracted.previousStage, noun: labels.issuedNoun }}
          />
          <FunnelStage
            title={labels.reported}
            count={stages.reported}
            testId="funnel-stage-reported"
            width={share(stages.reported)}
            cohortRate={{ ratio: rates.reported.cohort, noun: labels.issuedNoun }}
            previousStageRate={{ ratio: rates.reported.previousStage, noun: labels.contractedNoun }}
          />
          <FunnelStage
            title={labels.paid}
            count={stages.paid}
            testId="funnel-stage-paid"
            width={share(stages.paid)}
            final
            cohortRate={{ ratio: rates.paid.cohort, noun: labels.issuedNoun }}
            previousStageRate={{ ratio: rates.paid.previousStage, noun: labels.reportedNoun }}
          />
        </ol>
        <p data-testid="uncontracted-proposals" className="text-sm text-muted-foreground">
          {labels.uncontracted}: <span className="font-semibold tabular-nums text-brand-primary">{uncontracted}</span>
        </p>
      </section>

      <ConversionRequestsSection requests={data.requests} />
    </div>
  );
}
