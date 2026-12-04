"use client";

import { useEffect, useState } from "react";
import { ServiceProposalSummary } from "@/domain/messaging/types";
import { WorkOrder } from "@/domain/work-order/types";
import { Modal } from "@/components/ui/modal";
import { t } from "@/infrastructure/i18n/translations";
import { WorkOrderDetailModal } from "@/components/work-orders/WorkOrderDetailModal";
import { getWorkOrderByProposalAction } from "@/app/work-orders/actions";
import { ProposalStatusSection } from "./ProposalStatusSection";
import { ProposalActionsSection } from "./ProposalActionsSection";
import type { WorkOrderCalendarConnectionState } from "@/components/work-orders/useWorkOrderCalendarConnection";
import type { WorkOrderCalendarAuthorization } from "@/components/work-orders/WorkOrderCalendarConnection";
import { ClaimOperationLink } from "@/components/claims/ClaimOperationLink";

export interface ServiceProposalDetailModalProps {
  proposal: ServiceProposalSummary;
  onClose: () => void;
  onViewConversation?: (conversationId: number) => void;
  calendarConnection?: WorkOrderCalendarConnectionState;
  calendarAuthorization?: WorkOrderCalendarAuthorization;
}

interface LookedUpWorkOrder {
  proposalId: number;
  workOrder: WorkOrder | null;
}

export default function ServiceProposalDetailModal({
  proposal,
  onClose,
  onViewConversation,
  calendarConnection,
  calendarAuthorization,
}: ServiceProposalDetailModalProps) {
  const [lookedUp, setLookedUp] = useState<LookedUpWorkOrder | null>(null);
  const isAccepted = proposal.status === "accepted";
  const isProvider = proposal.counterpart.role === "consumer";

  useEffect(() => {
    if (!isAccepted) return;
    let isCurrent = true;
    const settle = (workOrder: WorkOrder | null) => {
      if (isCurrent) setLookedUp({ proposalId: proposal.id, workOrder });
    };
    getWorkOrderByProposalAction(proposal.id)
      .then((res) => settle(res.ok ? res.workOrder : null))
      .catch(() => settle(null));
    return () => {
      isCurrent = false;
    };
  }, [proposal.id, isAccepted]);

  const lookup = lookedUp?.proposalId === proposal.id ? lookedUp : null;
  const showsJobCard = isAccepted && (lookup === null || lookup.workOrder !== null);

  if (showsJobCard) {
    return (
      <WorkOrderDetailModal
        open={true}
        onClose={onClose}
        workOrderId={lookup?.workOrder?.id}
        isResolvingWorkOrder={lookup === null}
        conversationId={proposal.conversationId}
        initialAmountCents={proposal.amountCents}
        initialScheduledOn={proposal.scheduledOn}
        initialDescription={proposal.description}
        initialEstimatedDurationMinutes={proposal.estimatedDurationMinutes}
        isConsumer={!isProvider}
        counterpartName={proposal.counterpart.name}
        calendarConnection={calendarConnection}
        calendarAuthorization={calendarAuthorization}
        onViewConversation={onViewConversation ? () => onViewConversation(proposal.conversationId) : undefined}
      />
    );
  }

  const modalTitle = isProvider
    ? t.serviceProposals.chatPanel.proposalFor(proposal.counterpart.name)
    : t.serviceProposals.chatPanel.proposalFrom(proposal.counterpart.name);

  return (
    <Modal open={true} onClose={onClose} title={modalTitle} closeLabel={t.serviceProposals.chatPanel.closeLabel}>
      <div className="p-6 space-y-4" data-testid="service-proposal-detail-modal">
        <ProposalStatusSection proposal={proposal} onViewConversation={onViewConversation} />
        <ProposalActionsSection proposal={proposal} />
        <div className="flex justify-end border-t border-brand-line pt-3">
          <ClaimOperationLink reference={{ kind: "service_proposal", id: proposal.id }} isConsumer={!isProvider} />
        </div>
      </div>
    </Modal>
  );
}
