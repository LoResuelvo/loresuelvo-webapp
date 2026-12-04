import type { ProviderReview } from "@/domain/provider/reputation";
import { Button } from "@/components/ui/button";
import { t } from "@/infrastructure/i18n/translations";
import { ReputationStars } from "./ReputationStars";

interface ReputationReviewsListProps {
  readonly reviews: readonly ProviderReview[];
  readonly hasNextPage?: boolean;
  readonly onNextPage?: () => void;
  readonly isLoadingNextPage?: boolean;
}

function ReviewCard({ review }: { review: ProviderReview }) {
  const labels = t.providerReputation;
  const ratingAria = `${review.rating} ${
    review.rating === 1 ? labels.star : labels.stars
  }`;
  const hasDescription = review.description.trim().length > 0;

  return (
    <article
      data-testid="review-card"
      data-work-order-id={review.workOrderId}
      className="min-w-0 space-y-2 py-4"
    >
      <header className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <span className="min-w-0 break-words text-sm font-medium text-muted-foreground">
          {labels.workOrder} #{review.workOrderId}
        </span>
        <div role="img" className="flex shrink-0 items-center gap-2" aria-label={ratingAria}>
          <ReputationStars rating={review.rating} />
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {review.rating}
          </span>
        </div>
      </header>

      {hasDescription && (
        <p
          data-testid="review-description"
          className="break-words text-sm text-foreground leading-relaxed"
        >
          {review.description}
        </p>
      )}
    </article>
  );
}

export function ReputationReviewsList({
  reviews,
  hasNextPage = false,
  onNextPage,
  isLoadingNextPage = false,
}: ReputationReviewsListProps) {
  const labels = t.providerReputation;

  return (
    <section
      aria-labelledby="reputation-reviews-title"
      data-testid="reputation-reviews"
      className="space-y-3"
    >
      <h2 id="reputation-reviews-title" className="text-lg font-semibold">
        {labels.reviewsTitle}
      </h2>

      {reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">{labels.noReviews}</p>
      ) : (
        <div className="divide-y divide-brand-line border-y border-brand-line">
          {reviews.map((review) => (
            <ReviewCard key={review.workOrderId} review={review} />
          ))}
        </div>
      )}

      {hasNextPage && (
        <div className="flex justify-end pt-2">
          <Button
            type="button"
            onClick={onNextPage}
            disabled={isLoadingNextPage}
            variant="outline"
          >
            {labels.nextPage}
          </Button>
        </div>
      )}
    </section>
  );
}
