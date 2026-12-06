import type { ServiceProposalSummary } from "@/domain/messaging/types";
import { Provider } from "@/domain/provider/Provider";
import { Avatar } from "@/components/ui/avatar";
import { JobScheduleRows } from "@/components/messaging/proposals/JobScheduleRows";
import { t } from "@/infrastructure/i18n/translations";
import { formatSummaryAmount } from "@/lib/payments/payment-utils";

interface UpcomingJobCardProps {
  job: ServiceProposalSummary;
  onOpen: () => void;
}

export function UpcomingJobCard({ job, onOpen }: UpcomingJobCardProps) {
  const clientName = Provider.getDisplayName(job.counterpart);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={t.providerHome.scheduledJobsSection.openJob(clientName)}
      data-testid="upcoming-job-card"
      className="flex h-full w-full flex-col gap-3 rounded-xl border border-brand-line bg-white p-4 text-left transition-colors hover:border-brand-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
    >
      <div className="flex w-full min-w-0 items-center gap-3">
        <Avatar
          size="sm"
          src={job.counterpart.profilePhotoUrl}
          initials={Provider.getInitials(job.counterpart)}
          alt={clientName}
          className="shrink-0"
        />
        <div className="min-w-0">
          <p className="truncate text-body font-semibold text-foreground">{clientName}</p>
          <p className="text-body text-foreground tabular-nums">{formatSummaryAmount(job.amountCents)}</p>
        </div>
      </div>

      <JobScheduleRows scheduledOn={job.scheduledOn} durationMinutes={job.estimatedDurationMinutes} />

      {job.description && (
        <p className="line-clamp-2 break-words text-small leading-relaxed text-muted-foreground">{job.description}</p>
      )}
    </button>
  );
}
