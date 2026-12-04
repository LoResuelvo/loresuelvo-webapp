import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Provider } from "@/domain/provider/Provider";
import { t } from "@/infrastructure/i18n/translations";
import { formatDateTime } from "@/lib/date/date-utils";
import { formatAmountCents } from "@/lib/proposals/proposal-utils";
import { getHiringPositionForJob } from "@/lib/proposals/hiring-progress";
import type { JobEntry } from "@/lib/proposals/job-board";
import { JobProgressBar } from "./JobProgressBar";

type StatusVariant = "neutral" | "info" | "pending" | "success" | "danger";

export type JobAction = "report_completion" | "pay_balance" | "pay_deposit";

const monthFormatter = new Intl.DateTimeFormat("es-AR", { month: "short" });
const timeFormatter = new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false });

function jobStatus({ proposal, stage }: JobEntry, isProvider: boolean): { label: string; variant: StatusVariant } {
  const copy = t.serviceProposals.jobs.status;
  if (proposal.status === "pending") return { label: copy.pending(isProvider), variant: isProvider ? "neutral" : "pending" };
  if (proposal.status === "rejected") return { label: copy.rejected, variant: "danger" };
  switch (stage) {
    case "upcoming":
      return { label: copy.upcoming, variant: "info" };
    case "to_report":
      return { label: copy.to_report(isProvider), variant: isProvider ? "pending" : "neutral" };
    case "awaiting_payment":
      return { label: copy.awaiting_payment(isProvider), variant: isProvider ? "neutral" : "pending" };
    case "paid":
      return { label: copy.paid(isProvider), variant: "success" };
    default:
      return { label: copy.accepted, variant: "success" };
  }
}

export function jobAction({ proposal, stage }: JobEntry, isProvider: boolean): JobAction | null {
  if (proposal.status === "pending") return isProvider ? null : "pay_deposit";
  if (proposal.status !== "accepted") return null;
  if (isProvider) return stage === "to_report" ? "report_completion" : null;
  return stage === "awaiting_payment" ? "pay_balance" : null;
}

const actionLabel: Record<JobAction, string> = {
  report_completion: t.serviceProposals.jobs.actions.reportCompletion,
  pay_balance: t.serviceProposals.jobs.actions.payBalance,
  pay_deposit: t.serviceProposals.jobs.actions.payDeposit,
};

interface JobRowProps {
  entry: JobEntry;
  isProvider: boolean;
  onOpenDetail: () => void;
  onAction: (action: JobAction) => void;
}

/**
 * One job as an agenda line: when, with whom, how far it went and how much,
 * plus the single step this person has to take, if any.
 */
export function JobRow({ entry, isProvider, onOpenDetail, onAction }: JobRowProps) {
  const { proposal, hasOpenClaim } = entry;
  const { counterpart } = proposal;
  const displayName = Provider.getDisplayName(counterpart) || "Usuario";
  const scheduledOn = new Date(proposal.scheduledOn);
  const status = jobStatus(entry, isProvider);
  const action = jobAction(entry, isProvider);
  const position = getHiringPositionForJob(proposal.status, entry.stage);
  const category = !isProvider ? counterpart.categoryName : null;
  const isClosed = proposal.status === "rejected";

  return (
    <article
      data-testid="proposal-card"
      className="group relative flex gap-4 rounded-xl border border-brand-line bg-white p-3 transition-[border-color,box-shadow] hover:border-brand-primary/25 hover:shadow-sm focus-within:border-brand-primary/40 sm:p-4"
    >
      <time
        dateTime={proposal.scheduledOn}
        className={
          isClosed
            ? "flex w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-muted/60 py-2 text-muted-foreground"
            : "flex w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-neutral py-2 text-brand-primary"
        }
      >
        <span aria-hidden="true" className="text-caption font-medium text-muted-foreground">
          {monthFormatter.format(scheduledOn).replace(".", "")}
        </span>
        <span aria-hidden="true" className="font-amount text-title font-semibold leading-none">
          {String(scheduledOn.getDate()).padStart(2, "0")}
        </span>
        <span aria-hidden="true" className="mt-0.5 text-caption tabular-nums text-muted-foreground">
          {timeFormatter.format(scheduledOn)}
        </span>
        <span className="sr-only">{formatDateTime(proposal.scheduledOn)}</span>
      </time>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar
            size="xs"
            src={counterpart.profilePhotoUrl}
            alt={displayName}
            initials={Provider.getInitials(counterpart)}
            className="size-6 shrink-0 text-[10px]"
            imgTestId="proposal-card-avatar"
            fallbackTestId="proposal-card-avatar-fallback"
          />
          <h3 className="min-w-0 truncate text-body font-semibold text-foreground">
            <button
              type="button"
              onClick={onOpenDetail}
              aria-label={`Ver detalles de propuesta de ${displayName}`}
              className="text-left outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
            >
              {displayName}
            </button>
          </h3>
          {category && (
            <span data-testid="proposal-category" className="hidden shrink-0 text-small text-muted-foreground sm:inline">
              · {category}
            </span>
          )}
        </div>
        {proposal.description && (
          <p data-testid="proposal-description" title={proposal.description} className="truncate text-body-sm text-muted-foreground">
            {proposal.description}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {position && <JobProgressBar position={position} />}
          <Badge variant={status.variant} data-testid="job-stage">
            {status.label}
          </Badge>
          {hasOpenClaim && (
            <Badge variant="danger" data-testid="job-open-claim">
              {t.serviceProposals.jobs.openClaim}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end justify-between gap-2">
        <span
          className={
            isClosed
              ? "font-amount text-body-lg font-semibold text-muted-foreground line-through decoration-1"
              : "font-amount text-body-lg font-semibold text-foreground"
          }
        >
          {formatAmountCents(proposal.amountCents)}
        </span>
        {action && (
          <Button variant="brand" size="sm" className="relative z-10" onClick={() => onAction(action)}>
            {actionLabel[action]}
          </Button>
        )}
      </div>
    </article>
  );
}
