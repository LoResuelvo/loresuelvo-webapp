"use client";

import { FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/infrastructure/i18n/translations";
import { formatSummaryAmount } from "@/lib/payments/payment-utils";
import type { JobRequestInfo, ServiceProposalSummary } from "@/domain/messaging/types";

export interface ChatHeaderActionsState {
  pending?: boolean;
  isProvider?: boolean;
  isLoadingJobRequest?: boolean;
}

export interface ChatHeaderActionHandlers {
  onAccept?: () => void;
  onViewJobRequest?: () => void;
  onOpenProposal?: () => void;
  onCreateProposal?: () => void;
}

export interface ChatHeaderActionsProps {
  conversationState?: ChatHeaderActionsState;
  jobRequest?: JobRequestInfo | null;
  serviceProposal?: ServiceProposalSummary | null;
  actions?: ChatHeaderActionHandlers;
}

export function ChatHeaderActions({
  conversationState,
  jobRequest,
  serviceProposal,
  actions,
}: ChatHeaderActionsProps) {
  const pending = conversationState?.pending ?? false;
  const isProvider = conversationState?.isProvider ?? false;
  const isLoadingJobRequest = conversationState?.isLoadingJobRequest ?? false;
  const onAccept = actions?.onAccept;
  const onViewJobRequest = actions?.onViewJobRequest;
  const onOpenProposal = actions?.onOpenProposal;
  const onCreateProposal = actions?.onCreateProposal;
  const awaitsProposal = serviceProposal === null || serviceProposal?.status === "rejected";
  return (
    <>
      {onCreateProposal && awaitsProposal && (
        <Button
          variant="brand"
          size="sm"
          onClick={onCreateProposal}
          aria-label={t.messaging.createProposalAction}
          className="h-9 w-9 shrink-0 gap-1.5 px-0 sm:w-auto sm:px-3"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t.messaging.createProposalAction}</span>
        </Button>
      )}

      {serviceProposal && serviceProposal.status === "pending" && onOpenProposal && (
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenProposal}
          className="h-8 px-2.5 sm:px-3 text-xs font-semibold border-brand-accent bg-brand-accent-soft text-brand-accent-fg hover:bg-brand-accent/30 cursor-pointer gap-1.5 shrink-0 tabular-nums"
          aria-label={t.messaging.serviceProposal.headerPendingChipLabel}
        >
          <span className="w-2 h-2 rounded-full bg-brand-accent shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">
            {isProvider
              ? t.messaging.serviceProposal.headerPendingProviderChip
              : t.messaging.serviceProposal.headerPendingChip}
          </span>
          <span className="font-bold">{formatSummaryAmount(serviceProposal.amountCents)}</span>
        </Button>
      )}

      {isLoadingJobRequest ? (
        <Button
          variant="brandSecondary"
          disabled
          className="animate-pulse opacity-70"
        >
          {t.messaging.viewJobRequest}
        </Button>
      ) : (
        <>
          {jobRequest && (!pending || !isProvider || !onAccept) && (
            <Button
              variant="brandSecondary"
              onClick={onViewJobRequest}
              aria-label={t.messaging.viewJobRequestLabel}
            >
              {t.messaging.viewJobRequest}
            </Button>
          )}

          {pending && onAccept && (
            <Button
              variant="brandSecondary"
              onClick={onAccept}
            >
              {t.messaging.viewJobRequest}
            </Button>
          )}
        </>
      )}
    </>
  );
}

export default ChatHeaderActions;
