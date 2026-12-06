"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { t } from "@/infrastructure/i18n/translations";
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import { WorkOrder } from "@/domain/work-order/WorkOrder";
import { jobStage } from "@/domain/work-order/job-stage";
import { jobStatusBadge } from "@/lib/proposals/job-status";
import { formatLongDate, formatTime } from "@/lib/date/date-utils";
import {
  getWorkOrderDetailAction,
  createWorkOrderReviewAction,
} from "@/app/work-orders/actions";
import { WorkOrderSummarySection } from "./WorkOrderSummarySection";
import { WorkOrderActionsSection } from "./WorkOrderActionsSection";
import { ReviewWorkOrderForm } from "./ReviewWorkOrderForm";
import { ReportReviewForm } from "./ReportReviewForm";
import { useWorkOrderReviewReport } from "./useWorkOrderReviewReport";
import type { WorkOrderDetail } from "@/domain/work-order/types";
import type { WorkOrderCalendarConnectionState } from "@/components/work-orders/useWorkOrderCalendarConnection";
import WorkOrderCalendarConnection, {
  type WorkOrderCalendarAuthorization,
} from "./WorkOrderCalendarConnection";
import { Button } from "@/components/ui/button";
import { useResourceUpdate } from "@/infrastructure/notifications/NotificationContext";
import { ROUTES } from "@/lib/routes";
import { ClaimOperationLink } from "@/components/claims/ClaimOperationLink";
import { OpenClaimNotice } from "@/components/claims/OpenClaimNotice";
import { useOpenJobClaim } from "@/components/claims/useOpenJobClaim";
import { HiringProgressSteps } from "./HiringProgressSteps";
import { getHiringPositionForWorkOrder } from "@/lib/proposals/hiring-progress";
import { ScheduledDateTime } from "@/domain/shared/ScheduledDateTime";
import { useClock } from "@/hooks/useClock";
import { ReportWorkCompletionForm } from "./ReportWorkCompletionForm";
import { useConversationJobRequest } from "./useConversationJobRequest";

export type WorkOrderCardStep =
  "detail" | "report_completion" | "review" | "report_review";

const STEP_TITLES: Record<Exclude<WorkOrderCardStep, "detail">, string> = {
  report_completion: t.workOrderCompletion.modalTitle,
  review: t.workOrderReview.modalTitle,
  report_review: t.workOrderReviewReport.modalTitle,
};

const STEP_NOTICES: Record<Exclude<WorkOrderCardStep, "detail">, string> = {
  report_completion: t.workOrderCompletion.successMessage,
  review: t.workOrderReview.successMessage,
  report_review: t.workOrderReviewReport.successMessage,
};

export interface WorkOrderDetailModalProps {
  open: boolean;
  onClose: () => void;
  workOrderId?: number;
  initialAmountCents?: number;
  initialScheduledOn?: string;
  initialDescription?: string;
  initialEstimatedDurationMinutes?: number;
  isConsumer?: boolean;
  /** First name of the other party, used in the header and the review title. */
  counterpartName?: string;
  calendarConnection?: WorkOrderCalendarConnectionState;
  calendarAuthorization?: WorkOrderCalendarAuthorization;
  conversationId?: number;
  onViewConversation?: () => void;
  onCompletionReported?: () => void;
  initialStep?: WorkOrderCardStep;
  isResolvingWorkOrder?: boolean;
}

export function WorkOrderDetailModal({
  open,
  onClose,
  workOrderId,
  initialAmountCents = 1500000,
  initialScheduledOn = "2026-08-20T10:00:00Z",
  initialDescription = "Reparación de cañería en cocina",
  initialEstimatedDurationMinutes,
  isConsumer = true,
  counterpartName,
  calendarConnection,
  calendarAuthorization,
  conversationId,
  onViewConversation,
  onCompletionReported,
  initialStep = "detail",
  isResolvingWorkOrder = false,
}: WorkOrderDetailModalProps) {
  const { now } = useClock();
  const jobRequestState = useConversationJobRequest(
    open ? conversationId : undefined,
  );
  const [detail, setDetail] = useState<WorkOrderDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [refreshError, setRefreshError] = useState(false);
  const [step, setStep] = useState<WorkOrderCardStep>(initialStep);
  const [notice, setNotice] = useState<string | null>(null);
  const detailRef = useRef(detail);
  const requestGenerationRef = useRef(0);
  const detailContentRef = useRef<HTMLDivElement | null>(null);
  const currentWorkOrderIdRef = useRef(workOrderId);
  const isOpenRef = useRef(open);
  detailRef.current = detail;
  currentWorkOrderIdRef.current = workOrderId;
  isOpenRef.current = open;

  const isCurrentRequest = useCallback(
    (requestGeneration: number, requestedWorkOrderId: number) =>
      requestGeneration === requestGenerationRef.current &&
      isOpenRef.current &&
      currentWorkOrderIdRef.current === requestedWorkOrderId,
    [],
  );

  const fetchDetail = useCallback(
    async (isBackground = false) => {
      if (!open || !workOrderId) return;
      const requestGeneration = ++requestGenerationRef.current;
      if (!isBackground) {
        setIsLoading(true);
        setHasError(false);
      }
      try {
        const res = await getWorkOrderDetailAction(workOrderId);
        if (!isCurrentRequest(requestGeneration, workOrderId)) return;
        if (res.ok) {
          setDetail(res.detail);
          setRefreshError(false);
          setHasError(false);
        } else {
          if (isBackground && detailRef.current?.id === workOrderId) {
            setRefreshError(true);
          } else {
            setHasError(true);
          }
        }
      } catch {
        if (!isCurrentRequest(requestGeneration, workOrderId)) return;
        if (isBackground && detailRef.current?.id === workOrderId) {
          setRefreshError(true);
        } else {
          setHasError(true);
        }
      } finally {
        if (isCurrentRequest(requestGeneration, workOrderId)) {
          setIsLoading(false);
        }
      }
    },
    [isCurrentRequest, open, workOrderId],
  );

  useEffect(() => {
    setStep(initialStep);
    setNotice(null);
    if (open && workOrderId) {
      setDetail(null);
      setRefreshError(false);
      setHasError(false);
      void fetchDetail(false);
    }
    return () => {
      requestGenerationRef.current += 1;
    };
  }, [open, workOrderId, fetchDetail, initialStep]);

  useResourceUpdate("work_order", workOrderId, () => {
    if (open) {
      fetchDetail(true);
    }
  });

  const currentStatus = detail?.status ?? "scheduled";
  const amountCents = detail?.amountCents ?? initialAmountCents;
  const scheduledOn = detail?.scheduledOn ?? initialScheduledOn;
  const description = detail?.description ?? initialDescription;
  const estimatedDurationMinutes =
    detail?.estimatedDurationMinutes ?? initialEstimatedDurationMinutes;

  const status = jobStatusBadge(
    "accepted",
    jobStage(currentStatus, scheduledOn, now()),
    !isConsumer,
  );
  const hiringPosition = getHiringPositionForWorkOrder({
    status: currentStatus,
    review: detail?.review,
  });
  const headerTitle = counterpartName
    ? t.workOrderDetail.workWith(counterpartName)
    : t.workOrderDetail.orderLabel;
  const isProviderAwaitingJob =
    !isConsumer && currentStatus === "scheduled" && Boolean(detail);
  const isJobAhead = ScheduledDateTime.isFuture(
    ScheduledDateTime.create(scheduledOn),
    now(),
  );
  const canReportCompletion = isProviderAwaitingJob && !isJobAhead;
  const isAwaitingPayment = currentStatus === "awaiting_payment";
  const canRate = WorkOrder.canReview(
    { status: currentStatus, review: detail?.review },
    isConsumer,
  );
  const resolvedWorkOrderId = workOrderId ?? detail?.id ?? 0;
  const {
    hasBeenReported: hasReportedReview,
    isPending: isReportSubmitting,
    submitReport,
  } = useWorkOrderReviewReport(resolvedWorkOrderId);
  const openClaimId = useOpenJobClaim(
    open && detail ? { workOrderId: detail.id, serviceProposalId: detail.serviceProposalId } : null,
  );
  const canReportReview = Boolean(
    !isConsumer &&
    detail?.review &&
    detail.id === resolvedWorkOrderId &&
    !hasReportedReview,
  );
  const showDetail = useCallback(() => {
    setStep("detail");
    requestAnimationFrame(() => detailContentRef.current?.focus());
  }, []);
  const finishStep = (finished: Exclude<WorkOrderCardStep, "detail">) => {
    setNotice(STEP_NOTICES[finished]);
    showDetail();
  };
  const submitReview = async (input: { rating: number; comment?: string }) => {
    const res = await createWorkOrderReviewAction(resolvedWorkOrderId, input);
    if (res.ok) {
      setDetail((prev) => (prev ? { ...prev, review: res.review } : null));
    }
    return res;
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={step === "detail" ? headerTitle : STEP_TITLES[step]}
        closeLabel={t.workOrderDetail.closeButton}
        onBack={step === "detail" ? undefined : showDetail}
        backLabel={t.workOrderDetail.backTo(headerTitle)}
        className="z-[60]"
      >
        {step === "report_completion" ? (
          <ReportWorkCompletionForm
            workOrderId={resolvedWorkOrderId}
            onCancel={showDetail}
            onReported={() => {
              void fetchDetail(true);
              onCompletionReported?.();
              finishStep("report_completion");
            }}
          />
        ) : step === "review" ? (
          <ReviewWorkOrderForm
            onSubmitReview={submitReview}
            onCancel={showDetail}
            onReviewed={() => finishStep("review")}
          />
        ) : step === "report_review" ? (
          <ReportReviewForm
            onSubmitReport={submitReport}
            onCancel={showDetail}
            onReported={() => finishStep("report_review")}
          />
        ) : (
          <div
            className="p-6 space-y-5"
            data-testid="work-order-detail-modal"
            ref={detailContentRef}
            tabIndex={-1}
          >
            {refreshError && (
              <div
                role="alert"
                aria-live="assertive"
                data-testid="work-order-refresh-error"
                className="flex items-center justify-between p-3 rounded-md bg-brand-accent-soft border border-brand-accent text-brand-accent-fg text-caption"
              >
                <span>{t.notifications.refreshError.message}</span>
                <Button
                  size="sm"
                  variant="brand"
                  onClick={() => fetchDetail(true)}
                  className="h-7 px-2.5 text-xs font-semibold"
                >
                  {t.notifications.refreshError.retry}
                </Button>
              </div>
            )}
            {notice && !hasError && (
              <p
                role="status"
                data-testid="work-order-step-notice"
                className="flex items-center gap-2 rounded-lg bg-badge-success-bg px-3 py-2 text-small font-medium text-badge-success-fg"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {notice}
              </p>
            )}
            {hasError ? (
              <div
                data-testid="work-order-detail-error"
                className="flex flex-col items-center justify-center py-10 px-4 text-center space-y-3"
              >
                <div className="w-12 h-12 rounded-full bg-badge-danger-bg text-destructive flex items-center justify-center">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <p className="text-body font-semibold text-foreground">
                  {t.workOrderDetail.errorMessage}
                </p>
                <Button
                  size="sm"
                  variant="brand"
                  onClick={() => fetchDetail(false)}
                  className="h-8 px-3 text-caption font-semibold"
                >
                  {t.notifications.refreshError.retry}
                </Button>
              </div>
            ) : (isLoading && !detail) || isResolvingWorkOrder ? (
              <div
                data-testid="work-order-detail-loading"
                className="flex flex-col items-center justify-center py-12 space-y-3"
              >
                <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
                <p className="text-small text-muted-foreground font-medium">
                  {t.workOrderDetail.loadingText}
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <Badge variant={status.variant}>{status.label}</Badge>
                  <HiringProgressSteps position={hiringPosition} />
                </div>

                <WorkOrderSummarySection
                  amountCents={amountCents}
                  scheduledOn={scheduledOn}
                  description={description}
                  estimatedDurationMinutes={estimatedDurationMinutes}
                  paidOn={detail?.paidOn}
                  isConsumer={isConsumer}
                  completionReport={detail?.completionReport}
                  review={detail?.review}
                  request={conversationId ? jobRequestState : undefined}
                  showCompletionReport={isConsumer && isAwaitingPayment}
                />

                {canReportCompletion && (
                  <Button
                    type="button"
                    variant="brand"
                    className="h-11 w-full gap-2 rounded-xl text-sm font-semibold"
                    onClick={() => setStep("report_completion")}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {t.workOrderCompletion.informCompletionButton}
                  </Button>
                )}
                {isProviderAwaitingJob && isJobAhead && (
                  <p role="note" className="text-body-sm text-muted-foreground">
                    {t.workOrderCompletion.servicePendingBanner(
                      `${formatLongDate(scheduledOn).toLowerCase()} a las ${formatTime(scheduledOn)}`,
                    )}
                  </p>
                )}

                <WorkOrderActionsSection
                  workOrderId={resolvedWorkOrderId}
                  canPayBalance={isConsumer && isAwaitingPayment}
                  amountCents={amountCents}
                  canRate={canRate}
                  onOpenReview={() => setStep("review")}
                  canReportReview={canReportReview}
                  isReportSubmitting={isReportSubmitting}
                  onReportReview={() => setStep("report_review")}
                />

                {openClaimId && <OpenClaimNotice claimId={openClaimId} isConsumer={isConsumer} />}
              </>
            )}
            <footer className="empty:hidden flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-brand-line pt-4">
              {currentStatus === "scheduled" && (
                <WorkOrderCalendarConnection
                  connection={calendarConnection}
                  profileHref={
                    isConsumer ? ROUTES.consumer.profile : ROUTES.provider.profile
                  }
                  authorization={calendarAuthorization}
                  appearance="inline"
                />
              )}
              {onViewConversation && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1.5 px-2 text-small font-medium text-brand-primary"
                  onClick={onViewConversation}
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.serviceProposals.viewConversation}
                </Button>
              )}
              {detail && !hasError && !openClaimId && (
                <ClaimOperationLink
                  reference={{ kind: "work_order", id: detail.id }}
                  isConsumer={isConsumer}
                />
              )}
            </footer>
          </div>
        )}
      </Modal>
    </>
  );
}

export default WorkOrderDetailModal;
