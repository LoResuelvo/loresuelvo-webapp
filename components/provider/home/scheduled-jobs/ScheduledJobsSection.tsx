"use client";

import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { useState } from "react";
import { t } from "@/infrastructure/i18n/translations";
import { ServiceProposalSummary } from "@/domain/messaging/types";
import ServiceProposalDetailModal from "@/components/messaging/proposals/ServiceProposalDetailModal";
import { useRouter } from "next/navigation";
import { getServiceProposalsAction } from "@/app/prestador/mensajes/actions";
import { Button } from "@/components/ui/button";
import { jobsFromToday } from "@/lib/proposals/proposal-utils";
import { useRealtimeProposalList } from "@/components/messaging/proposals/useRealtimeProposalList";
import { UpcomingJobCard } from "./UpcomingJobCard";

const VISIBLE_JOBS = 4;

interface ScheduledJobsSectionProps {
  jobs: ServiceProposalSummary[];
}

async function getScheduledJobs(): Promise<ServiceProposalSummary[]> {
  const proposals = await getServiceProposalsAction();
  return proposals.filter((proposal) => proposal.status === "accepted");
}

export default function ScheduledJobsSection({ jobs }: ScheduledJobsSectionProps) {
  const { items: scheduledJobs, refreshError, retry } = useRealtimeProposalList(
    jobs,
    getScheduledJobs
  );
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const router = useRouter();

  const selectedJob = scheduledJobs.find((job) => job.id === selectedJobId) ?? null;
  const upcomingJobs = jobsFromToday(scheduledJobs);
  const visibleJobs = upcomingJobs.slice(0, VISIBLE_JOBS);
  const hiddenJobsExist = upcomingJobs.length > VISIBLE_JOBS;
  const copy = t.providerHome.scheduledJobsSection;

  return (
    <>
      <section
        role="region"
        aria-labelledby="scheduled-jobs-title"
        aria-label={t.providerHome.scheduledJobsSection.ariaLabel}
        className="min-w-0 rounded-lg border border-brand-line bg-white p-4 sm:p-6"
      >
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id="scheduled-jobs-title" className="font-heading text-xl font-semibold text-brand-primary">
              {copy.title}
            </h2>
            <p className="mt-1 text-body leading-relaxed text-muted-foreground">{copy.description}</p>
          </div>
          <Link
            href={ROUTES.provider.jobs}
            className="inline-flex min-h-10 items-center text-body font-semibold text-brand-secondary underline-offset-4 hover:underline"
          >
            {hiddenJobsExist ? copy.viewAll(upcomingJobs.length) : t.providerHome.overview.viewJobs}
          </Link>
        </div>

        {refreshError && (
          <div
            role="alert"
            aria-live="assertive"
            data-testid="scheduled-jobs-refresh-error"
            className="flex items-center justify-between gap-3 p-3 mb-4 rounded-md bg-brand-accent-soft border border-brand-accent text-brand-accent-fg text-caption"
          >
            <span>{t.notifications.refreshError.message}</span>
            <Button size="sm" variant="brand" onClick={retry}>
              {t.notifications.refreshError.retry}
            </Button>
          </div>
        )}

        {visibleJobs.length === 0 ? (
          <p className="rounded-lg border border-dashed border-brand-line px-4 py-8 text-center text-body leading-relaxed text-muted-foreground">
            {copy.emptyState}
          </p>
        ) : (
          <ul aria-label={copy.listLabel} className="grid gap-4 sm:grid-cols-2">
            {visibleJobs.map((job) => (
              <li key={job.id}>
                <UpcomingJobCard job={job} onOpen={() => setSelectedJobId(job.id)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {selectedJob && (
        <ServiceProposalDetailModal
          proposal={selectedJob}
          onClose={() => setSelectedJobId(null)}
          onViewConversation={() => {
            const counterpartId = selectedJob.counterpart.id;
            setSelectedJobId(null);
            router.push(`/prestador/mensajes?consumer_id=${counterpartId}`);
          }}
        />
      )}
    </>
  );
}
