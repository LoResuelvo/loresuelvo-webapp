import { ServiceProposalSummary } from "@/domain/messaging/types";
import type { WorkOrderStatus } from "@/domain/work-order/types";
import { Duration } from "@/domain/shared/Duration";
import { ServiceProposal } from "@/domain/messaging/ServiceProposal";
import { Provider } from "@/domain/provider/Provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { t } from "@/infrastructure/i18n/translations";
import { formatCompactDateTime } from "@/lib/date/date-utils";
import { formatSummaryAmount } from "@/lib/payments/payment-utils";
import { ProposalSettlementSummary } from "./ProposalSettlementSummary";

export interface ProposalStatusSectionProps {
  proposal: ServiceProposalSummary;
  onViewConversation?: (conversationId: number) => void;
  workOrderStatus?: WorkOrderStatus;
}

export function ProposalStatusSection({
  proposal,
  onViewConversation,
  workOrderStatus,
}: ProposalStatusSectionProps) {
  const counterpart = proposal.counterpart;
  const displayName = Provider.getDisplayName(counterpart) || "Usuario";
  const initials = Provider.getInitials(counterpart);
  const statusBadge = ServiceProposal.getStatusBadge(proposal.status);
  const duration = Duration.format(proposal.estimatedDurationMinutes);

  return (
    <>
      {/* Counterpart info */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-brand-line">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar
            src={counterpart.profilePhotoUrl}
            initials={initials}
            alt={`${t.messaging.photoAlt} ${displayName}`}
            size="md"
            className="shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-foreground leading-tight">{displayName}</p>
              <Badge variant={statusBadge.variant}>
                {statusBadge.label}
              </Badge>
            </div>
            {counterpart.categoryName && (
              <p className="text-body-sm text-muted-foreground mt-0.5">{counterpart.categoryName}</p>
            )}
          </div>
        </div>

        {onViewConversation && (
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-small text-brand-primary h-8 px-3 font-medium cursor-pointer hover:bg-muted/60 hover:text-brand-primary shrink-0"
            onClick={() => onViewConversation(proposal.conversationId)}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            {t.serviceProposals.viewConversation}
          </Button>
        )}
      </div>

      {/* Receipt */}
      <section aria-label={t.serviceProposals.chatPanel.receiptLabel} className="space-y-3">
        <div className="space-y-1">
          <p className="text-caption font-medium text-muted-foreground">{t.serviceProposals.chatPanel.amountLabel}</p>
          <p data-testid="proposal-detail-amount" className="text-3xl font-bold leading-none text-foreground tabular-nums">
            {formatSummaryAmount(proposal.amountCents)}
          </p>
          <p className="text-sm font-medium text-muted-foreground tabular-nums">
            <span>{formatCompactDateTime(proposal.scheduledOn)}</span>
            {duration && (
              <>
                <span aria-hidden="true"> · </span>
                <span data-testid="proposal-duration-info">{duration}</span>
              </>
            )}
          </p>
        </div>

        <ProposalSettlementSummary proposal={proposal} workOrderStatus={workOrderStatus} />

        {proposal.description && (
          <div className="space-y-1 border-t border-brand-line pt-3">
            <p className="text-caption font-medium text-muted-foreground">
              {t.serviceProposals.chatPanel.descriptionLabel}
            </p>
            <p className="text-body leading-relaxed text-foreground whitespace-pre-wrap max-h-60 overflow-y-auto pr-1">
              {proposal.description}
            </p>
          </div>
        )}
      </section>
    </>
  );
}
