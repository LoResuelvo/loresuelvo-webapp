import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, Star } from "lucide-react";
import { hasPerformanceFigures, type ProviderPerformanceSummary } from "@/domain/provider/performance-summary";
import { t } from "@/infrastructure/i18n/translations";
import { formatSummaryAmount } from "@/lib/payments/payment-utils";
import { ROUTES } from "@/lib/routes";

interface PerformanceOverviewProps {
  summary?: ProviderPerformanceSummary;
}

const ratingFormat = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2.5">
      <dt className="text-body text-muted-foreground">{label}</dt>
      <dd className="text-body-lg font-semibold text-foreground tabular-nums">{children}</dd>
    </div>
  );
}

export default function PerformanceOverview({ summary }: PerformanceOverviewProps) {
  const copy = t.providerHome.overview;
  const showFigures = summary !== undefined && hasPerformanceFigures(summary);

  return (
    <aside aria-label={copy.performanceTitle} className="rounded-lg border border-brand-line bg-white p-4 sm:p-6">
      <h2 className="flex items-center gap-2 font-heading text-xl font-semibold text-brand-primary">
        <BarChart3 className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        {copy.performanceTitle}
      </h2>

      {showFigures ? (
        <section aria-label={copy.performancePeriod} className="mt-1">
          <p className="text-small text-muted-foreground">{copy.performancePeriod}</p>
          <dl className="mt-1 divide-y divide-brand-line">
            {summary.collectedCents !== null && (
              <Figure label={copy.collectedLabel}>{formatSummaryAmount(summary.collectedCents)}</Figure>
            )}
            {summary.paidJobs !== null && <Figure label={copy.paidJobsLabel}>{summary.paidJobs}</Figure>}
            {summary.rating !== null && (
              <Figure label={copy.ratingLabel}>
                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 fill-brand-accent text-brand-accent" aria-hidden="true" />
                  {copy.ratingValue(ratingFormat.format(summary.rating.average), summary.rating.reviewCount)}
                </span>
              </Figure>
            )}
          </dl>
        </section>
      ) : (
        <p className="mt-1 text-body leading-relaxed text-muted-foreground">{copy.performanceDescription}</p>
      )}

      <Link
        href={ROUTES.provider.activity}
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand-line px-4 py-2 text-body font-semibold text-brand-primary transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
      >
        {copy.performanceAction}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </aside>
  );
}
