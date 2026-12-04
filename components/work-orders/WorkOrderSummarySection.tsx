"use client";

import type { Ref } from "react";
import { CheckCircle2, Star } from "lucide-react";
import { Money } from "@/domain/shared/Money";
import { Duration } from "@/domain/shared/Duration";
import { CompletionEvidenceSection } from "./CompletionEvidenceSection";
import { t } from "@/infrastructure/i18n/translations";
import { formatCompactDateTime, formatDateTime } from "@/lib/date/date-utils";
import type { WorkOrderDetail } from "@/domain/work-order/types";

export interface WorkOrderSummarySectionProps {
  amountCents: number;
  scheduledOn: string;
  description?: string;
  estimatedDurationMinutes?: number;
  paidOn?: string;
  completionReport?: WorkOrderDetail["completionReport"];
  review?: WorkOrderDetail["review"];
  reviewSectionRef?: Ref<HTMLDivElement>;
}

export function WorkOrderSummarySection({
  amountCents,
  scheduledOn,
  description,
  estimatedDurationMinutes,
  paidOn,
  completionReport,
  review,
  reviewSectionRef,
}: WorkOrderSummarySectionProps) {
  const duration = Duration.format(estimatedDurationMinutes);

  return (
    <div className="space-y-4">
      <section aria-label={t.workOrderDetail.amountLabel} className="space-y-1">
        <p className="text-caption font-medium text-muted-foreground">{t.workOrderDetail.amountLabel}</p>
        <p className="text-3xl font-bold leading-none text-foreground tabular-nums">
          {Money.format(Money.create(amountCents))}
        </p>
        <p className="text-sm font-medium text-muted-foreground tabular-nums">
          <span>{formatCompactDateTime(scheduledOn)}</span>
          {duration && (
            <>
              <span aria-hidden="true"> · </span>
              <span data-testid="work-order-duration-info">{duration}</span>
            </>
          )}
        </p>
        {paidOn && (
          <p data-testid="work-order-paid-info" className="flex items-center gap-1.5 pt-1 text-sm text-brand-secondary">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.workOrderDetail.paidOnLabel}</span>
            <span className="font-medium tabular-nums">{formatDateTime(paidOn)}</span>
          </p>
        )}
      </section>

      {description && (
        <section className="space-y-1 border-t border-brand-line pt-4">
          <h4 className="text-caption font-medium text-muted-foreground">{t.workOrderDetail.descriptionLabel}</h4>
          <p className="text-body leading-relaxed text-foreground whitespace-pre-wrap">
            {description}
          </p>
        </section>
      )}

      {completionReport && (
        <CompletionEvidenceSection report={completionReport} />
      )}

      {review && (
        <div
          data-testid="work-order-review-section"
          role="region"
          aria-label={t.workOrderDetail.reviewSectionTitle}
          tabIndex={-1}
          ref={reviewSectionRef}
          className="space-y-2 border-t border-brand-line pt-4 focus:outline-none"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-caption font-medium text-muted-foreground">
              {t.workOrderDetail.reviewSectionTitle}
            </h4>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  data-testid={
                    i < review.rating ? "star-filled" : "star-empty"
                  }
                  className={`w-4 h-4 ${
                    i < review.rating
                      ? "fill-brand-accent text-brand-accent"
                      : "text-muted-foreground/50"
                  }`}
                />
              ))}
            </div>
          </div>
          {review.comment && (
            <p className="text-body text-foreground leading-relaxed font-normal italic">
              “{review.comment}”
            </p>
          )}
        </div>
      )}
    </div>
  );
}
