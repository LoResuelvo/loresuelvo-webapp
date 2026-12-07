"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { awaitingProposalsSentIn, daysWaiting, isStale, type AwaitingProposal } from "@/domain/provider/awaiting-proposal";
import { useClock } from "@/hooks/useClock";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { statisticsSummaryMoney } from "../statistics/statistics-format";
import { sentAgo } from "./conversion-format";

interface ConversionAwaitingProposalsProps {
  readonly proposals: readonly AwaitingProposal[];
  readonly period: { readonly from: string; readonly to: string };
  readonly uncontracted: number;
}

function AwaitingProposalRow({ proposal, now }: { readonly proposal: AwaitingProposal; readonly now: Date }) {
  const labels = t.providerConversion;
  const days = daysWaiting(proposal, now);
  const clientId = `awaiting-proposal-${proposal.id}-client`;

  return (
    <li data-testid="awaiting-proposal" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
      <div className="min-w-0">
        <p id={clientId} className="text-base font-semibold text-brand-primary">{proposal.client}</p>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium tabular-nums text-foreground">{statisticsSummaryMoney(proposal.amountCents)}</span>
          {" · "}
          <span className={isStale(days) ? "font-medium text-badge-warning-fg" : undefined}>{sentAgo(days)}</span>
        </p>
      </div>
      <Link
        href={`${ROUTES.provider.messages}?consumer_id=${proposal.clientId}`}
        aria-describedby={clientId}
        className="inline-flex min-h-10 items-center gap-1 text-base font-medium text-brand-secondary hover:underline focus-visible:outline-2 focus-visible:outline-brand-secondary"
      >
        {labels.writeClient}
        <ChevronRight aria-hidden="true" className="size-4" />
      </Link>
    </li>
  );
}

export function ConversionAwaitingProposals({ proposals, period, uncontracted }: ConversionAwaitingProposalsProps) {
  const labels = t.providerConversion;
  const { now } = useClock();
  const awaiting = awaitingProposalsSentIn(proposals, period);
  const current = now();

  return (
    <section aria-labelledby="conversion-awaiting-title" className="space-y-3">
      <div className="flex items-center gap-1">
        <h2 id="conversion-awaiting-title" className="text-subtitle font-bold">{labels.awaitingTitle}</h2>
        <StatisticsInfoTip id="conversion-awaiting-help" text={labels.awaitingHelp} />
      </div>
      <div className="rounded-xl border border-brand-line bg-white px-4">
        <div data-testid="uncontracted-proposals" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-brand-line py-3">
          <p className="flex min-w-0 items-baseline gap-2 text-base text-muted-foreground">
            <span className="shrink-0 font-heading text-2xl font-bold tabular-nums text-brand-primary">{uncontracted}</span>
            <span className="min-w-0">{labels.uncontracted}</span>
          </p>
          {uncontracted > 0 && (
            <Link href={`${ROUTES.provider.jobs}?tab=proposals`} className="text-sm font-medium text-brand-secondary underline underline-offset-2">
              {labels.viewAllProposals}
            </Link>
          )}
        </div>
        {awaiting.length > 0 && (
          <ul className="divide-y divide-brand-line">
            {awaiting.map((proposal) => <AwaitingProposalRow key={proposal.id} proposal={proposal} now={current} />)}
          </ul>
        )}
      </div>
    </section>
  );
}
