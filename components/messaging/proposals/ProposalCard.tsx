import React from "react";
import { ServiceProposalSummary } from "@/domain/messaging/types";
import { Money } from "@/domain/shared/Money";
import { ServiceProposal } from "@/domain/messaging/ServiceProposal";
import { Provider } from "@/domain/provider/Provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/date/date-utils";
import { t } from "@/infrastructure/i18n/translations";

interface ProposalCardProps {
  proposal: ServiceProposalSummary;
  onClick?: () => void;
  isProvider: boolean;
  className?: string;
  /** Hide the status when the surrounding list already implies it. */
  showStatus?: boolean;
}

export function ProposalCard({ proposal, onClick, isProvider, className, showStatus = true }: ProposalCardProps) {
  const { counterpart } = proposal;
  const statusBadge = ServiceProposal.getStatusBadge(proposal.status);
  
  // If the one who looks at the card is the consumer, the counterpart is the provider, and vice versa
  const displayName = Provider.getDisplayName(counterpart) || "Usuario";
  const initials = Provider.getInitials(counterpart);
  const displayCategory = !isProvider && counterpart.categoryName ? counterpart.categoryName : null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (onClick && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div 
      className={cn(
        "bg-card flex flex-col justify-between gap-3 rounded-xl border p-4 shadow-sm transition-shadow",
        onClick && "cursor-pointer hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
        className
      )}
      data-testid="proposal-card"
      onClick={onClick}
      onKeyDown={handleKeyDown}
      tabIndex={onClick ? 0 : undefined}
      role={onClick ? "button" : undefined}
      aria-label={onClick ? `Ver detalles de propuesta de ${displayName}` : undefined}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar 
              className="border shrink-0"
              size="sm"
              src={counterpart.profilePhotoUrl} 
              alt={displayName}
              initials={initials}
              imgTestId="proposal-card-avatar"
              fallbackTestId="proposal-card-avatar-fallback"
            />
            
            <div className="flex flex-col min-w-0">
              <h3 className="text-foreground text-sm font-semibold leading-none truncate">{displayName}</h3>
              {displayCategory && (
                <span 
                  className="text-muted-foreground mt-1 text-xs truncate" 
                  data-testid="proposal-category"
                >
                  {displayCategory}
                </span>
              )}
            </div>
          </div>

          {showStatus && (
            <Badge variant={statusBadge.variant} className="shrink-0 whitespace-nowrap">
              {statusBadge.label}
            </Badge>
          )}
        </div>

        <div className="bg-muted/30 grid grid-cols-2 gap-2 rounded-lg p-3">
          <div className="flex flex-col gap-1">
            <span className="text-small font-medium text-muted-foreground">{t.serviceProposals.card.amount}</span>
            <span className="text-foreground text-body font-semibold">
              {Money.format(Money.create(proposal.amountCents))}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-small font-medium text-muted-foreground">{t.serviceProposals.card.scheduledOn}</span>
            <span className="text-foreground text-body font-medium whitespace-nowrap tabular-nums">
              {formatDateTime(proposal.scheduledOn)}
            </span>
          </div>
        </div>

        {proposal.description && (
          <div className="flex flex-col gap-1.5">
            <span className="text-small font-medium text-muted-foreground">{t.serviceProposals.card.description}</span>
            <p 
              className="text-foreground/90 text-body leading-relaxed line-clamp-2 break-words" 
              data-testid="proposal-description"
              title={proposal.description}
            >
              {proposal.description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
