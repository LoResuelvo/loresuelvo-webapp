import type { ConversionRequests } from "@/domain/provider/conversion";
import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { formatConversionPercentage } from "./conversion-format";

function RequestMetric({ label, value, testId, detail }: { readonly label: string; readonly value: string; readonly testId: string; readonly detail?: string }) {
  return (
    <div data-testid={testId} className="flex min-w-0 items-baseline gap-2">
      <dt className="order-2 text-sm text-muted-foreground">
        {label}
        {detail && <span className="ml-1 text-xs tabular-nums text-muted-foreground">({detail})</span>}
      </dt>
      <dd className="order-1 font-heading text-2xl font-bold tabular-nums text-brand-primary">{value}</dd>
    </div>
  );
}

export function ConversionRequestsSection({ requests }: { readonly requests: ConversionRequests }) {
  const labels = t.providerConversion;
  const rate = requests.acceptanceRate;

  return (
    <section aria-labelledby="conversion-requests-title" data-testid="conversion-requests-section" className="space-y-3">
      <div className="flex items-center gap-1">
        <h2 id="conversion-requests-title" className="text-lg font-semibold">{labels.requestsTitle}</h2>
        <StatisticsInfoTip id="conversion-requests-help" text={labels.requestsHelp} />
      </div>
      <dl className="flex flex-wrap gap-x-8 gap-y-3 border-y border-brand-line py-4">
        <RequestMetric label={labels.requestsReceived} value={String(requests.received)} testId="requests-received" />
        <RequestMetric label={labels.requestsAccepted} value={String(requests.accepted)} testId="requests-accepted" />
        <RequestMetric label={labels.requestsPending} value={String(requests.pending)} testId="requests-pending" />
        <RequestMetric
          label={labels.acceptanceRate}
          value={formatConversionPercentage(rate.percentage)}
          detail={`${rate.numerator} de ${rate.denominator} ${labels.acceptanceRateNoun}`}
          testId="requests-acceptance-rate"
        />
      </dl>
    </section>
  );
}
