import type { ProviderRatingDistribution, ProviderReputation } from "@/domain/provider/reputation";
import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { reputationRating, reputationCoverage } from "./reputation-format";
import { ReputationStars } from "./ReputationStars";

function starLabel(rating: number): string {
  const labels = t.providerReputation;
  const key = `star${rating}` as "star1" | "star2" | "star3" | "star4" | "star5";
  return labels[key] ?? `${rating} ${labels.stars}`;
}

function RatingDistributionList({
  distribution,
  reviewCount,
}: {
  distribution: readonly ProviderRatingDistribution[];
  reviewCount: number;
}) {
  const labels = t.providerReputation;
  const sorted = [...distribution].sort((a, b) => b.rating - a.rating);

  return (
    <div className="min-w-0" data-testid="rating-distribution">
      <h3 className="mb-2 text-sm font-medium text-muted-foreground">{labels.ratingDistribution}</h3>
      <ul className="space-y-1.5">
        {sorted.map(({ rating, count }) => {
          const percentage = reviewCount > 0 ? (count / reviewCount) * 100 : 0;
          return (
            <li key={rating} className="flex items-center gap-3 text-sm">
              <span className="w-20 shrink-0 text-foreground">{starLabel(rating)}</span>
              <div className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-brand-neutral" aria-hidden="true">
                <div className="h-full rounded-full bg-brand-accent" style={{ width: `${percentage}%` }} />
              </div>
              <span className="min-w-8 shrink-0 text-right font-semibold tabular-nums text-foreground">{count}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function CoverageSection({ data }: { data: ProviderReputation }) {
  const labels = t.providerReputation;

  return (
    <section aria-labelledby="reputation-coverage-title" data-testid="reputation-coverage" className="space-y-2">
      <div className="flex items-center gap-1">
        <h2 id="reputation-coverage-title" className="text-lg font-semibold">{labels.coverage}</h2>
        <StatisticsInfoTip id="reputation-coverage-help" text={labels.coverageHelp} />
      </div>
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold tabular-nums text-brand-primary">{data.reviewedPaidOrders}</span>{" "}
        {labels.coverageOf}{" "}
        <span className="font-semibold tabular-nums text-brand-primary">{data.eligiblePaidOrders}</span>{" "}
        {labels.coverageSentence}
        <span aria-hidden="true"> · </span>
        <span className="sr-only">. {labels.coveragePercentage}: </span>
        <span data-testid="reputation-coverage-percentage" className="font-semibold tabular-nums text-brand-primary">
          {reputationCoverage(data.coveragePercentage)}
        </span>
      </p>
    </section>
  );
}

export function ReputationIndicators({ data }: { data: ProviderReputation }) {
  const labels = t.providerReputation;

  return (
    <div className="min-w-0 space-y-8">
      <section aria-labelledby="reputation-indicators-title" data-testid="reputation-indicators" className="space-y-3">
        <h2 id="reputation-indicators-title" className="sr-only">{labels.indicators}</h2>
        <div className="grid gap-8 border-y border-brand-line py-5 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:divide-x md:divide-brand-line">
          <dl className="space-y-2">
            <div>
              <dt className="sr-only">{labels.averageRating}</dt>
              <dd className="space-y-2">
                <span className="flex items-baseline gap-2">
                  <span className="font-heading text-5xl font-bold leading-none tabular-nums tracking-tight text-brand-primary">
                    {reputationRating(data.averageRating)}
                  </span>
                  {data.averageRating !== null && <span className="text-sm text-muted-foreground">{labels.outOfFive}</span>}
                </span>
                <ReputationStars rating={data.averageRating} size="lg" />
              </dd>
            </div>
            <div className="flex items-baseline gap-1 text-sm text-muted-foreground">
              <dt className="order-2">{data.reviewCount === 1 ? labels.reviewOne : labels.reviewMany}</dt>
              <dd className="order-1 font-semibold tabular-nums text-brand-primary">{data.reviewCount}</dd>
            </div>
          </dl>
          <div className="min-w-0 md:pl-8">
            <RatingDistributionList distribution={data.ratingDistribution} reviewCount={data.reviewCount} />
          </div>
        </div>
      </section>

      <CoverageSection data={data} />
    </div>
  );
}
