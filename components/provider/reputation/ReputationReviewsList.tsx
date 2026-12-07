"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, MessageSquareText } from "lucide-react";
import type { ProviderReview } from "@/domain/provider/reputation";
import { jobsWithClient } from "@/domain/provider/performance-job";
import { Button } from "@/components/ui/button";
import { WorkOrderDetailModal } from "@/components/work-orders/WorkOrderDetailModal";
import { formatLongDate } from "@/lib/date/date-utils";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import { ReputationStars } from "./ReputationStars";
import { usePerformanceJob, usePerformanceJobs } from "../statistics/PerformanceJobs";

interface ReputationReviewsListProps {
  readonly reviews: readonly ProviderReview[];
  readonly totalReviews?: number;
  readonly hasNextPage?: boolean;
  readonly onNextPage?: () => void;
  readonly isLoadingNextPage?: boolean;
}

const openJobButton = "inline-flex min-h-10 items-center gap-1 text-base font-medium text-brand-secondary after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-brand-secondary";

function ReviewCard({ review, onOpenJob }: { review: ProviderReview; onOpenJob: () => void }) {
  const labels = t.providerReputation;
  const job = usePerformanceJob(review.workOrderId);
  const clientJobs = jobsWithClient(usePerformanceJobs(), job?.clientId ?? -1);
  const ratingAria = `${review.rating} ${review.rating === 1 ? labels.star : labels.stars}`;
  const description = review.description.trim();
  const authorId = `review-${review.workOrderId}-author`;

  return (
    <article
      data-testid="review-card"
      data-work-order-id={review.workOrderId}
      className="group relative flex min-w-0 flex-col gap-2 rounded-xl border border-brand-line bg-white p-4 transition-colors hover:border-brand-secondary/50 hover:bg-brand-neutral/20"
    >
      <header className="flex min-w-0 items-start gap-3">
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-neutral text-base font-semibold text-brand-primary">
          {job ? job.client.charAt(0).toUpperCase() : "#"}
        </span>
        <div className="min-w-0 flex-1">
          <p id={authorId} className="break-words text-base font-semibold text-brand-primary">
            {job ? job.client : labels.jobFallback(review.workOrderId)}
          </p>
          {job && (
            <p className="text-sm text-muted-foreground">
              {labels.jobOn(formatLongDate(job.scheduledOn).toLowerCase())}
              {clientJobs > 1 && <> · <span className="whitespace-nowrap font-medium text-brand-secondary">{labels.repeatClient(clientJobs)}</span></>}
            </p>
          )}
        </div>
        <div role="img" className="flex shrink-0 items-center gap-1.5" aria-label={ratingAria}>
          <ReputationStars rating={review.rating} />
          <span className="text-base font-semibold tabular-nums text-foreground">{review.rating}</span>
        </div>
      </header>

      <div className="space-y-1 sm:pl-13">
        {job?.description && (
          <p data-testid="review-job" className="line-clamp-2 text-sm text-muted-foreground">{job.description}</p>
        )}
        {description ? (
          <p data-testid="review-description" className="break-words text-base leading-relaxed text-foreground">
            {description}
          </p>
        ) : (
          <p className="text-base text-muted-foreground">{labels.noComment}</p>
        )}
      </div>

      <div className="mt-auto flex">
        <button type="button" className={openJobButton} aria-describedby={authorId} onClick={onOpenJob}>
          {labels.viewJob}
          <ChevronRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </article>
  );
}

function ReviewsEmptyState() {
  const labels = t.providerReputation;
  return (
    <div className="flex items-start gap-3 rounded-xl border border-dashed border-brand-line bg-white p-5">
      <MessageSquareText aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-brand-secondary" />
      <div className="space-y-1">
        <p className="text-base font-medium text-foreground">{labels.noReviews}</p>
        <p className="text-sm text-muted-foreground">{labels.noReviewsHelp}</p>
      </div>
    </div>
  );
}

export function ReputationReviewsList({
  reviews,
  totalReviews,
  hasNextPage = false,
  onNextPage,
  isLoadingNextPage = false,
}: ReputationReviewsListProps) {
  const labels = t.providerReputation;
  const router = useRouter();
  const jobs = usePerformanceJobs();
  const [openWorkOrderId, setOpenWorkOrderId] = useState<number | null>(null);
  const openJob = openWorkOrderId === null ? undefined : jobs[openWorkOrderId];

  return (
    <section aria-labelledby="reputation-reviews-title" data-testid="reputation-reviews" className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="reputation-reviews-title" className="text-subtitle font-bold">
          {labels.reviewsTitle}
        </h2>
        {reviews.length > 0 && totalReviews !== undefined && (
          <p data-testid="reputation-reviews-shown" className="text-sm text-muted-foreground">
            {labels.shownReviews(reviews.length, totalReviews)}
          </p>
        )}
      </div>

      {reviews.length === 0 ? (
        <ReviewsEmptyState />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {reviews.map(review => (
            <ReviewCard
              key={review.workOrderId}
              review={review}
              onOpenJob={() => setOpenWorkOrderId(review.workOrderId)}
            />
          ))}
        </div>
      )}

      {hasNextPage && (
        <div className="flex justify-center pt-1">
          <Button type="button" onClick={onNextPage} disabled={isLoadingNextPage} variant="outline" className="h-11 w-full px-6 text-base sm:w-auto">
            {labels.nextPage}
          </Button>
        </div>
      )}

      {openWorkOrderId !== null && (
        <WorkOrderDetailModal
          open
          onClose={() => setOpenWorkOrderId(null)}
          workOrderId={openWorkOrderId}
          isConsumer={false}
          conversationId={openJob?.conversationId}
          counterpartName={openJob?.clientFirstName}
          initialScheduledOn={openJob?.scheduledOn}
          initialDescription={openJob?.description}
          onViewConversation={openJob ? () => router.push(`${ROUTES.provider.messages}?consumer_id=${openJob.clientId}`) : undefined}
        />
      )}
    </section>
  );
}
