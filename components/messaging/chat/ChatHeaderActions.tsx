"use client";

import { FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/infrastructure/i18n/translations";
import type { JobRequestInfo, ServiceProposalSummary } from "@/domain/messaging/types";

export interface ChatHeaderActionsState {
  pending?: boolean;
  isProvider?: boolean;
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
  const onAccept = actions?.onAccept;
  const onViewJobRequest = actions?.onViewJobRequest;
  const onOpenProposal = actions?.onOpenProposal;
  const onCreateProposal = actions?.onCreateProposal;
  const awaitsProposal = serviceProposal === null || serviceProposal?.status === "rejected";
  const asksToReview = serviceProposal?.status === "pending" && !isProvider;
  const openProposalLabel = asksToReview
    ? t.messaging.hiringStatus.reviewProposal
    : serviceProposal?.status === "accepted"
      ? t.messaging.hiringStatus.viewJob
      : t.messaging.hiringStatus.viewProposal;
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

      {serviceProposal && serviceProposal.status !== "rejected" && onOpenProposal && (
        <Button
          variant={asksToReview ? "brand" : "outline"}
          size="sm"
          onClick={onOpenProposal}
          className="h-9 shrink-0"
        >
          {openProposalLabel}
        </Button>
      )}

      {jobRequest && (!pending || !isProvider || !onAccept) && (
        <Button
          variant="outline"
          size="sm"
          onClick={onViewJobRequest}
          aria-label={t.messaging.viewJobRequestLabel}
          className="h-9 shrink-0"
        >
          {t.messaging.viewJobRequest}
        </Button>
      )}

      {pending && onAccept && (
        <Button variant="brandSecondary" onClick={onAccept}>
          {t.messaging.viewJobRequest}
        </Button>
      )}
    </>
  );
}

export default ChatHeaderActions;
