import { ChevronDown } from "lucide-react";
import type { ProviderProfileWorkOrder } from "@/domain/provider/types";
import { ScheduledDateTime } from "@/domain/shared/ScheduledDateTime";
import { t } from "@/infrastructure/i18n/translations";
import { RatingStars } from "@/components/ui/rating-stars";

interface ProviderWorkOrderItemProps {
  workOrder: ProviderProfileWorkOrder;
}

export function ProviderWorkOrderItem({ workOrder }: ProviderWorkOrderItemProps) {
  const { profile } = t.consumerSearch;
  const { review, completionReport } = workOrder;

  return (
    <li className="min-w-0">
      <article className="min-w-0 py-5">
        <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="min-w-0 break-words text-body-lg font-medium text-foreground">{workOrder.description}</h3>
          <p className="shrink-0 text-small text-muted-foreground tabular-nums">
            {ScheduledDateTime.formatDateOnly(workOrder.scheduledOn)}
          </p>
        </div>

        <section className="mt-3 min-w-0" aria-labelledby={`review-${workOrder.id}`}>
          <h4 id={`review-${workOrder.id}`} className="sr-only">
            {profile.reviewLabel}
          </h4>
          {review ? (
            <figure className="min-w-0">
              <div className="flex items-center gap-2">
                <RatingStars rating={review.rating} starClassName="size-5" />
                <span className="text-body font-bold text-brand-primary tabular-nums">
                  <span className="sr-only">{profile.reviewRatingLabel(review.rating.toFixed(1))}</span>
                  <span aria-hidden="true">{review.rating.toFixed(1)}</span>
                </span>
              </div>
              <blockquote className="mt-2 min-w-0 break-words whitespace-pre-wrap text-body-lg leading-relaxed text-brand-primary">
                “{review.description}”
              </blockquote>
            </figure>
          ) : (
            <p className="break-words text-body-sm text-muted-foreground">{profile.reviewEmpty}</p>
          )}
        </section>

        <details className="group mt-2 min-w-0">
          <summary className="flex min-h-10 w-fit cursor-pointer list-none items-center gap-1 rounded-sm text-body-sm font-medium text-brand-secondary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary [&::-webkit-details-marker]:hidden">
            <h4>{profile.completionReportLabel}</h4>
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="mt-1 min-w-0 border-l-2 border-border pl-3">
            <p className="min-w-0 break-words whitespace-pre-wrap text-body text-muted-foreground">
              {completionReport.description}
            </p>
            <p className="mt-1 text-small text-muted-foreground tabular-nums">
              {profile.reportedOnLabel} {ScheduledDateTime.formatDateOnly(completionReport.reportedOn)}
            </p>
          </div>
        </details>
      </article>
    </li>
  );
}
