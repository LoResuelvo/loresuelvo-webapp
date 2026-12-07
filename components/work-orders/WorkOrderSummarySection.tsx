"use client";

import { Star } from "lucide-react";
import { Money } from "@/domain/shared/Money";
import { CompletionEvidenceSection } from "./CompletionEvidenceSection";
import { JobWhenAndWhere } from "./JobWhenAndWhere";
import { JobRequestOrigin } from "./JobRequestOrigin";
import { ExpandableText } from "./ExpandableText";
import { t } from "@/infrastructure/i18n/translations";
import { formatLongDate } from "@/lib/date/date-utils";
import type { WorkOrderDetail } from "@/domain/work-order/types";
import type { JobRequestSummary } from "@/ports/messaging/job-request-repository";

export interface WorkOrderJobRequestState {
  jobRequest: JobRequestSummary | null;
  isLoading: boolean;
  hasError: boolean;
}

export interface WorkOrderSummarySectionProps {
  amountCents: number;
  scheduledOn: string;
  description?: string;
  estimatedDurationMinutes?: number;
  paidOn?: string;
  isConsumer?: boolean;
  completionReport?: WorkOrderDetail["completionReport"];
  review?: WorkOrderDetail["review"];
  request?: WorkOrderJobRequestState;
  showCompletionReport?: boolean;
}

const NO_REQUEST: WorkOrderJobRequestState = { jobRequest: null, isLoading: false, hasError: false };

export function WorkOrderSummarySection({
  amountCents,
  scheduledOn,
  description,
  estimatedDurationMinutes,
  paidOn,
  isConsumer = true,
  completionReport,
  review,
  request = NO_REQUEST,
  showCompletionReport = false,
}: WorkOrderSummarySectionProps) {
  return (
    <div className="space-y-4">
      <JobWhenAndWhere
        scheduledOn={scheduledOn}
        estimatedDurationMinutes={estimatedDurationMinutes}
        address={request.jobRequest?.serviceAddress}
        isAddressLoading={request.isLoading}
        hasAddressError={request.hasError}
        showDirections={!isConsumer}
      />

      <section aria-labelledby="work-order-agreement-title" className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-4">
          <h4 id="work-order-agreement-title" className="text-small font-medium text-muted-foreground">
            {t.workOrderDetail.agreementTitle}
          </h4>
          <p className="flex items-baseline gap-2">
            <span className="text-small text-muted-foreground">{t.workOrderDetail.totalLabel}</span>
            <span className="font-amount text-body-lg font-semibold text-foreground">
              {Money.format(Money.create(amountCents))}
            </span>
          </p>
        </div>
        {description && (
          <ExpandableText text={description} className="text-body leading-relaxed text-foreground" />
        )}
        {paidOn && (
          <p data-testid="work-order-paid-info" className="pt-1 text-body-sm text-muted-foreground">
            {t.workOrderDetail.paidOn(isConsumer, formatLongDate(paidOn).toLowerCase())}
          </p>
        )}
      </section>

      {request.jobRequest && <JobRequestOrigin jobRequest={request.jobRequest} />}

      {completionReport && (
        <CompletionEvidenceSection report={completionReport} defaultOpen={showCompletionReport} />
      )}

      {review && (
        <div
          data-testid="work-order-review-section"
          role="region"
          aria-label={t.workOrderDetail.reviewSectionTitle}
          className="space-y-2 border-t border-brand-line pt-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-small font-medium text-muted-foreground">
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
