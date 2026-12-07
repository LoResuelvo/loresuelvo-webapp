"use client";

import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import { t } from "@/infrastructure/i18n/translations";
import { ServiceBalancePayment } from "@/components/payments/ServiceBalancePayment";
import { createServiceBalanceCheckoutAction } from "@/app/work-orders/actions";

export interface WorkOrderActionsSectionProps {
  workOrderId: number;
  canPayBalance: boolean;
  amountCents: number;
  canRate: boolean;
  onOpenReview: () => void;
  canReportReview: boolean;
  isReportSubmitting: boolean;
  onReportReview: () => void;
}

export function WorkOrderActionsSection({
  workOrderId,
  canPayBalance,
  amountCents,
  canRate,
  onOpenReview,
  canReportReview,
  isReportSubmitting,
  onReportReview,
}: WorkOrderActionsSectionProps) {
  return (
    <>
      {canPayBalance && (
        <ServiceBalancePayment
          workOrderId={workOrderId}
          totalServiceAmountCents={amountCents}
          createCheckout={createServiceBalanceCheckoutAction}
        />
      )}

      {canRate && (
        <div className="pt-2">
          <Button
            type="button"
            variant="brand"
            className="w-full h-11 rounded-xl text-sm font-semibold gap-2 shadow-xs cursor-pointer"
            data-testid="open-review-button"
            onClick={onOpenReview}
          >
            <Star className="w-4 h-4 fill-current" />
            {t.workOrderDetail.rateServiceButton}
          </Button>
        </div>
      )}

      {canReportReview && (
        <p className="-mt-2 flex flex-wrap items-baseline gap-x-1.5 text-sm text-muted-foreground">
          <span>{t.workOrderReviewReport.reportHint}</span>
          <button
            type="button"
            className="rounded-sm font-medium text-brand-primary underline underline-offset-2 hover:text-brand-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary disabled:opacity-60"
            data-testid="report-review-button"
            onClick={onReportReview}
            disabled={isReportSubmitting}
            aria-busy={isReportSubmitting}
          >
            {isReportSubmitting
              ? t.workOrderReviewReport.submittingButton
              : t.workOrderReviewReport.reportButton}
          </button>
        </p>
      )}
    </>
  );
}
