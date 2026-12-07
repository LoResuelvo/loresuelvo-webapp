import { ChevronRight } from "lucide-react";
import { ServiceProposalSummary } from "@/domain/messaging/types";
import { Money } from "@/domain/shared/Money";
import { Provider } from "@/domain/provider/Provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/date/date-utils";
import { t } from "@/infrastructure/i18n/translations";
import { jobStatusBadge } from "@/lib/proposals/job-status";

interface ProposalCardProps {
  proposal: ServiceProposalSummary;
  isProvider: boolean;
  onClick?: () => void;
  actionLabel?: string;
  className?: string;
}

export function ProposalCard({ proposal, isProvider, onClick, actionLabel, className }: ProposalCardProps) {
  const copy = t.serviceProposals.card;
  const { counterpart } = proposal;
  const statusBadge = jobStatusBadge(proposal.status, null, isProvider);
  const displayName = Provider.getDisplayName(counterpart) || copy.unknownCounterpart;
  const initials = Provider.getInitials(counterpart);
  const displayCategory = !isProvider && counterpart.categoryName ? counterpart.categoryName : null;

  return (
    <article
      className={cn(
        "relative bg-card flex flex-col gap-3 rounded-xl border p-4 shadow-sm transition-shadow",
        onClick && "hover:shadow-md has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-brand-primary",
        className
      )}
      data-testid="proposal-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 flex-1 basis-44 items-center gap-3">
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
            <h3 className="text-foreground text-body font-semibold leading-tight truncate">{displayName}</h3>
            {displayCategory && (
              <span className="text-muted-foreground mt-0.5 text-sm truncate" data-testid="proposal-category">
                {displayCategory}
              </span>
            )}
          </div>
        </div>
        <Badge variant={statusBadge.variant} className="shrink-0 whitespace-nowrap text-sm">
          {statusBadge.label}
        </Badge>
      </div>

      <dl className="bg-muted/30 grid grid-cols-2 gap-2 rounded-lg p-3">
        <div className="flex flex-col gap-1">
          <dt className="text-sm font-medium text-muted-foreground">{copy.amount}</dt>
          <dd className="text-foreground text-body font-semibold">{Money.format(Money.create(proposal.amountCents))}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm font-medium text-muted-foreground">{copy.scheduledOn}</dt>
          <dd className="text-foreground text-body font-medium whitespace-nowrap tabular-nums">
            {formatDateTime(proposal.scheduledOn)}
          </dd>
        </div>
      </dl>

      {proposal.description && (
        <p
          className="text-foreground/90 text-body leading-relaxed line-clamp-2 break-words"
          data-testid="proposal-description"
          title={proposal.description}
        >
          {proposal.description}
        </p>
      )}

      {onClick && (
        <button
          type="button"
          onClick={onClick}
          className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-primary px-4 text-body font-semibold text-white transition-colors hover:bg-brand-primary/90 focus-visible:outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
        >
          {actionLabel ?? copy.viewDetails}
          <span className="sr-only">{copy.detailsFor(displayName)}</span>
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      )}
    </article>
  );
}
