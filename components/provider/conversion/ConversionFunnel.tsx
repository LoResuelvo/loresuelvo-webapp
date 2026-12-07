import type { ProviderConversion, ConversionRatio } from "@/domain/provider/conversion";
import type { AwaitingProposal } from "@/domain/provider/awaiting-proposal";
import { ChevronRight } from "lucide-react";
import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { StatisticsPeriodLine } from "../statistics/StatisticsPeriodLine";
import { contractedHeadline, formatConversionPercentage, formatConversionRatio } from "./conversion-format";
import { ConversionAwaitingProposals } from "./ConversionAwaitingProposals";
import { ConversionRequestsSection } from "./ConversionRequestsSection";

interface StageRate {
  readonly ratio: ConversionRatio;
  readonly noun: string;
}

interface FunnelStageProps {
  readonly title: string;
  readonly count: number;
  readonly testId: string;
  readonly width: number;
  readonly final?: boolean;
  readonly last?: boolean;
  readonly cohortRate?: StageRate;
  readonly previousStageRate?: StageRate;
  readonly showPreviousStage?: boolean;
}

function FunnelStage({ title, count, testId, width, final, last, cohortRate, previousStageRate, showPreviousStage = true }: FunnelStageProps) {
  const labels = t.providerConversion;
  const barLabel = [
    `${title}: ${count}`,
    cohortRate && formatConversionRatio(cohortRate.ratio, cohortRate.noun),
    previousStageRate && `${labels.previousStageRate} ${formatConversionRatio(previousStageRate.ratio, previousStageRate.noun)}`,
  ].filter(Boolean).join(". ");

  return (
    <li data-testid={testId} className="relative min-w-0 space-y-2 rounded-xl border border-brand-line bg-white p-3 sm:p-4">
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-heading text-3xl font-bold leading-none tabular-nums text-brand-primary">{count}</span>
        {cohortRate && (
          <span className="text-sm tabular-nums text-muted-foreground">
            {cohortRate.ratio.percentage === null
              ? labels.unavailable
              : `${formatConversionPercentage(cohortRate.ratio.percentage)} ${labels.cohortRate}`}
          </span>
        )}
      </p>
      <div role="img" aria-label={barLabel} className="h-2 w-full overflow-hidden rounded-full bg-brand-neutral">
        <div
          className={`h-full rounded-full ${final ? "bg-brand-secondary" : "bg-brand-primary"}`}
          style={{ width: `${count > 0 ? Math.max(2, Math.min(100, width)) : 0}%` }}
        />
      </div>
      {previousStageRate && showPreviousStage && (
        <p className="text-sm tabular-nums text-muted-foreground">
          {labels.previousStageRate} {formatConversionRatio(previousStageRate.ratio, previousStageRate.noun)}
        </p>
      )}
      {!last && (
        <ChevronRight aria-hidden="true" className="absolute -right-4 top-1/2 z-10 hidden size-5 -translate-y-1/2 text-brand-neutral-strong lg:block" />
      )}
    </li>
  );
}

function ConversionHeadline({ data }: { readonly data: ProviderConversion }) {
  const labels = t.providerConversion;
  const { stages, rates } = data.proposals;
  const headline = stages.issued > 0 ? contractedHeadline(rates.contracted.cohort.percentage) : null;

  return (
    <section aria-labelledby="conversion-headline-title" data-testid="conversion-headline" className="space-y-1 rounded-xl bg-brand-neutral/40 px-5 py-4">
      <h2 id="conversion-headline-title" className="sr-only">{labels.headlineTitle}</h2>
      <p className="font-heading text-xl font-bold text-brand-primary sm:text-2xl">{headline ?? labels.noProposalsSent}</p>
      {headline && (
        <p className="text-base text-muted-foreground">{labels.headlineDetail(stages.contracted, stages.issued)}</p>
      )}
    </section>
  );
}

export function ConversionFunnel({ data, awaitingProposals = [] }: { readonly data: ProviderConversion; readonly awaitingProposals?: readonly AwaitingProposal[] }) {
  const labels = t.providerConversion;
  const { stages, rates, uncontracted } = data.proposals;
  const share = (value: number) => (stages.issued > 0 ? (value / stages.issued) * 100 : 0);

  return (
    <div className="min-w-0 space-y-8">
      <StatisticsPeriodLine
        from={data.period.from}
        to={data.period.to}
        periodTestId="conversion-period"
      />

      <ConversionHeadline data={data} />

      <section aria-labelledby="conversion-funnel-title" className="space-y-3">
        <div className="flex items-center gap-1">
          <h2 id="conversion-funnel-title" className="text-subtitle font-bold">{labels.funnelTitle}</h2>
          <StatisticsInfoTip id="conversion-cohort-help" text={labels.cohortHelp} />
        </div>
        <ol className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
          <FunnelStage title={labels.issued} count={stages.issued} testId="funnel-stage-issued" width={100} />
          <FunnelStage
            title={labels.contracted}
            count={stages.contracted}
            testId="funnel-stage-contracted"
            width={share(stages.contracted)}
            cohortRate={{ ratio: rates.contracted.cohort, noun: labels.issuedNoun }}
            previousStageRate={{ ratio: rates.contracted.previousStage, noun: labels.issuedNoun }}
            showPreviousStage={false}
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
            last
            cohortRate={{ ratio: rates.paid.cohort, noun: labels.issuedNoun }}
            previousStageRate={{ ratio: rates.paid.previousStage, noun: labels.reportedNoun }}
          />
        </ol>
      </section>

      <ConversionAwaitingProposals proposals={awaitingProposals} period={data.period} uncontracted={uncontracted} />

      <ConversionRequestsSection requests={data.requests} />
    </div>
  );
}
