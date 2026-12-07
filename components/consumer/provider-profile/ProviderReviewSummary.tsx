import { Star } from "lucide-react";
import type { ProviderProfileWorkOrder } from "@/domain/provider/types";
import { ProviderModule } from "@/domain/provider/Provider";
import { t } from "@/infrastructure/i18n/translations";
import { RatingStars } from "@/components/ui/rating-stars";

interface ProviderReviewSummaryProps {
  rating: number;
  reviews: number;
  workOrders: readonly ProviderProfileWorkOrder[];
}

export function ProviderReviewSummary({ rating, reviews, workOrders }: ProviderReviewSummaryProps) {
  const copy = t.consumerUx.providerProfile;
  const { profile } = t.consumerSearch;
  const distribution = ProviderModule.getRatingDistribution(workOrders);

  return (
    <section aria-labelledby="provider-opinions-title" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
      <h2 id="provider-opinions-title" className="text-subtitle font-bold text-brand-primary">
        {copy.opinionsTitle}
      </h2>

      {reviews > 0 ? (
        <>
          <div role="group" aria-label={profile.ratingLabel} className="mt-4 flex items-center gap-4">
            <span className="text-4xl font-bold leading-none text-brand-primary tabular-nums">{rating.toFixed(1)}</span>
            <div className="space-y-1">
              <RatingStars rating={rating} starClassName="size-5" />
              <span className="block text-body text-muted-foreground">{profile.reviewsCount(reviews)}</span>
            </div>
          </div>

          {distribution.total > 0 && (
            <ul className="mt-5 space-y-2" role="list">
              {distribution.levels.map(({ stars, count }) => (
                <li key={stars} className="flex items-center gap-3 text-body">
                  <span className="sr-only">{copy.distributionLevel(stars, count)}</span>
                  <span aria-hidden="true" className="h-2.5 flex-1 overflow-hidden rounded-full bg-brand-neutral">
                    <span
                      className="block h-full rounded-full bg-brand-primary"
                      style={{ width: `${(count / distribution.total) * 100}%` }}
                    />
                  </span>
                  <span aria-hidden="true" className="flex w-9 shrink-0 items-center justify-end gap-1 tabular-nums text-muted-foreground">
                    {stars}
                    <Star className="size-3.5 fill-current" />
                  </span>
                </li>
              ))}
            </ul>
          )}

          {distribution.total > 0 && distribution.total !== reviews && (
            <p className="mt-3 text-small text-muted-foreground">{copy.distributionNote(distribution.total)}</p>
          )}
        </>
      ) : (
        <p className="mt-3 text-body text-muted-foreground">{profile.reviewsEmpty}</p>
      )}
    </section>
  );
}
