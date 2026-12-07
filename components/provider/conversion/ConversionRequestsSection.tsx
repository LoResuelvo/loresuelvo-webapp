import Link from "next/link";
import type { ConversionRequests } from "@/domain/provider/conversion";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { formatConversionPercentage } from "./conversion-format";

function RequestMetric({ label, value, testId, link }: { readonly label: string; readonly value: number; readonly testId: string; readonly link?: string }) {
  const labels = t.providerConversion;
  return (
    <div data-testid={testId} className="flex min-w-0 items-baseline gap-2">
      <dt className="order-2 text-sm text-muted-foreground">{label}</dt>
      <dd className="order-1 font-heading text-xl font-bold tabular-nums text-brand-primary">{value}</dd>
      {link && value > 0 && (
        <dd className="order-3">
          <Link href={link} aria-label={`${labels.pendingLink}: ${label}`} className="text-sm font-medium text-brand-secondary underline underline-offset-2">{labels.pendingLink}</Link>
        </dd>
      )}
    </div>
  );
}

export function ConversionRequestsSection({ requests }: { readonly requests: ConversionRequests }) {
  const labels = t.providerConversion;
  const rate = requests.acceptanceRate;

  return (
    <section aria-labelledby="conversion-requests-title" data-testid="conversion-requests-section" className="space-y-3">
      <div className="flex items-center gap-1">
        <h2 id="conversion-requests-title" className="text-subtitle font-bold">{labels.requestsTitle}</h2>
        <StatisticsInfoTip id="conversion-requests-help" text={labels.requestsHelp} />
      </div>
      <div className="grid gap-4 border-y border-brand-line py-5 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:items-center sm:divide-x sm:divide-brand-line">
        <dl data-testid="requests-acceptance-rate" className="flex min-w-0 flex-col gap-1 sm:pr-6">
          <dt className="order-2 font-medium text-foreground">{labels.acceptanceRate}</dt>
          <dd className="order-1 font-heading text-3xl font-bold leading-tight tabular-nums text-brand-primary">{formatConversionPercentage(rate.percentage)}</dd>
          <dd className="order-3 text-sm tabular-nums text-muted-foreground">{labels.acceptanceDetail(rate.numerator, rate.denominator)}</dd>
        </dl>
        <dl className="flex flex-wrap gap-x-8 gap-y-3 sm:pl-6">
          <RequestMetric label={labels.requestsReceived} value={requests.received} testId="requests-received" />
          <RequestMetric label={labels.requestsAccepted} value={requests.accepted} testId="requests-accepted" />
          <RequestMetric label={labels.requestsPending} value={requests.pending} testId="requests-pending" link={ROUTES.provider.home} />
        </dl>
      </div>
    </section>
  );
}
