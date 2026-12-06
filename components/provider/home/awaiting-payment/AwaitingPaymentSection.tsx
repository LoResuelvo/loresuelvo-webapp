"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import type { JobAwaitingPayment } from "@/domain/work-order/awaiting-payment";
import { Provider } from "@/domain/provider/Provider";
import ServiceProposalDetailModal from "@/components/messaging/proposals/ServiceProposalDetailModal";
import { t } from "@/infrastructure/i18n/translations";
import { formatLongDate } from "@/lib/date/date-utils";
import { formatSummaryAmount } from "@/lib/payments/payment-utils";
import { ROUTES } from "@/lib/routes";

const VISIBLE_JOBS = 3;

interface AwaitingPaymentSectionProps {
  jobs: JobAwaitingPayment[];
}

export default function AwaitingPaymentSection({ jobs }: AwaitingPaymentSectionProps) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = jobs.find(({ proposal }) => proposal.id === selectedId)?.proposal ?? null;
  const copy = t.providerHome.awaitingPaymentSection;

  if (jobs.length === 0) return null;

  const hiddenJobsExist = jobs.length > VISIBLE_JOBS;

  return (
    <>
      <section aria-labelledby="awaiting-payment-title" className="rounded-lg border border-brand-line bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 id="awaiting-payment-title" className="font-heading text-xl font-semibold text-brand-primary">
            {copy.title}
          </h2>
          {hiddenJobsExist && (
            <Link
              href={ROUTES.provider.jobs}
              className="inline-flex min-h-10 items-center text-body font-semibold text-brand-secondary underline-offset-4 hover:underline"
            >
              {copy.viewAll(jobs.length)}
            </Link>
          )}
        </div>
        <p className="mt-1 text-body leading-relaxed text-muted-foreground">{copy.description}</p>

        <ul className="mt-3 divide-y divide-brand-line border-y border-brand-line">
          {jobs.slice(0, VISIBLE_JOBS).map(({ proposal, balanceCents }) => {
            const clientName = Provider.getDisplayName(proposal.counterpart);
            return (
              <li key={proposal.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(proposal.id)}
                  aria-label={t.providerHome.scheduledJobsSection.openJob(clientName)}
                  className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body font-semibold text-foreground">{clientName}</span>
                    <span className="block text-small text-muted-foreground">
                      {copy.jobOn(formatLongDate(proposal.scheduledOn))}
                    </span>
                  </span>
                  <span className="text-body-lg font-semibold text-foreground tabular-nums">
                    {formatSummaryAmount(balanceCents)}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {selected && (
        <ServiceProposalDetailModal
          proposal={selected}
          onClose={() => setSelectedId(null)}
          onViewConversation={() => {
            const counterpartId = selected.counterpart.id;
            setSelectedId(null);
            router.push(`${ROUTES.provider.messages}?consumer_id=${counterpartId}`);
          }}
        />
      )}
    </>
  );
}
