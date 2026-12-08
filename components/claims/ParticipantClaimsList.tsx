"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ClaimActionResult } from "@/app/claims/actions";
import type { ClaimListCriteria, ClaimPage, ClaimReferenceOption, ClaimStatus, ClaimSummary } from "@/domain/claim/types";
import { t } from "@/infrastructure/i18n/translations";
import { formatLongDate } from "@/lib/date/date-utils";
import { useClaimList } from "./useClaimList";
import { claimStatusVariant } from "./claim-status-variant";
import { describeClaimJob } from "./claim-job";
import { CLAIM_LIST_PAGE_SIZE } from "./claim-list-config";

const FILTER_THRESHOLD = 5;
const CLAIM_STATUSES = ["open", "in_review", "resolved", "dismissed"] as const satisfies readonly ClaimStatus[];

export interface ParticipantClaimsListProps {
  references?: readonly ClaimReferenceOption[];
  onListClaims: (criteria: ClaimListCriteria) => Promise<ClaimActionResult<ClaimPage>>;
  initialClaims?: Promise<ClaimActionResult<ClaimPage>>;
  onOpenClaim?: (claimId: number, opener: HTMLButtonElement) => void;
  action?: ReactNode;
}

function dayOf(value: string): string {
  return formatLongDate(value).replace(/^\S+ /, "") || value;
}

function ClaimRow({
  claim,
  references,
  onOpen,
}: {
  claim: ClaimSummary;
  references: readonly ClaimReferenceOption[];
  onOpen?: (claimId: number, opener: HTMLButtonElement) => void;
}) {
  const job = describeClaimJob(references, claim.reference);
  const summary = [t.claims.reasons[claim.reason], job.detail].filter(Boolean).join(" · ");
  const dates = [
    t.claims.list.submittedOn(dayOf(claim.createdOn)),
    claim.closedOn ? t.claims.list.closedOn(dayOf(claim.closedOn)) : null,
  ].filter(Boolean).join(" · ");

  return (
    <button
      type="button"
      data-testid={`claim-row-${claim.id}`}
      onClick={(event) => onOpen?.(claim.id, event.currentTarget)}
      className="flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-brand-neutral/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-secondary sm:px-5"
    >
      <span className="min-w-0 flex-1 space-y-1">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="break-words text-body font-semibold text-foreground">{job.title}</span>
          <Badge variant={claimStatusVariant[claim.status]} className="shrink-0">
            {t.claims.status[claim.status]}
          </Badge>
        </span>
        <span className="block break-words text-body-sm text-foreground">{summary}</span>
        <span className="block text-body-sm text-muted-foreground">{dates}</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}

export function ParticipantClaimsList({ references = [], onListClaims, initialClaims, onOpenClaim, action }: ParticipantClaimsListProps) {
  const [status, setStatus] = useState<ClaimStatus | undefined>();
  const [page, setPage] = useState(1);
  const { state, retry } = useClaimList({ status, page, limit: CLAIM_LIST_PAGE_SIZE }, onListClaims, initialClaims);

  function handleStatusChange(value: string) {
    setStatus(CLAIM_STATUSES.find((candidate) => candidate === value));
    setPage(1);
  }

  const isEmptyHistory = state.status === "loaded" && state.page.items.length === 0 && !status && state.page.page === 1;
  const showStatusFilter = Boolean(status) || (state.status === "loaded" && state.page.total > FILTER_THRESHOLD);
  const totalPages = state.status === "loaded"
    ? Math.max(1, Math.ceil(state.page.total / state.page.limit))
    : 1;

  return (
    <section
      aria-labelledby="claim-list-heading"
      className={isEmptyHistory
        ? "space-y-3 rounded-lg border border-brand-line bg-white p-4 sm:p-5"
        : "space-y-5 rounded-lg border border-brand-line bg-white p-5 sm:p-6"}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="claim-list-heading" className="sr-only">
            {t.claims.list.title}
          </h2>
          {action}
        </div>
        <div hidden={!showStatusFilter} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <label htmlFor="claim-list-status" className="text-sm font-semibold text-foreground">
            {t.claims.list.filterLabel}
          </label>
          <select
            id="claim-list-status"
            data-testid="claim-list-status"
            value={status ?? ""}
            onChange={(event) => handleStatusChange(event.currentTarget.value)}
            className="min-h-11 w-full rounded-lg border border-border bg-white px-3 text-sm text-foreground sm:w-56 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
          >
            <option value="">{t.claims.list.allStatuses}</option>
            {CLAIM_STATUSES.map((claimStatus) => (
              <option key={claimStatus} value={claimStatus}>{t.claims.status[claimStatus]}</option>
            ))}
          </select>
        </div>
      </div>

      {state.status === "loading" && (
        <p role="status" aria-live="polite" data-testid="claim-list-loading" className="py-8 text-center text-sm text-muted-foreground">
          {t.claims.list.loading}
        </p>
      )}

      {state.status === "error" && (
        <div role="alert" data-testid="claim-list-error" className="flex flex-col items-start gap-3 rounded-md border border-destructive/25 bg-badge-danger-bg p-4 text-sm text-badge-danger-fg sm:flex-row sm:items-center sm:justify-between">
          <p>{state.message}</p>
          <Button type="button" variant="brand" onClick={retry}>
            {t.claims.list.retry}
          </Button>
        </div>
      )}

      {state.status === "loaded" && state.page.items.length === 0 && (
        <p role="status" className={isEmptyHistory ? "text-sm text-muted-foreground" : "rounded-md bg-brand-neutral/40 px-4 py-6 text-center text-sm text-muted-foreground"}>
          {isEmptyHistory ? t.claims.list.emptyHistory : t.claims.list.empty}
        </p>
      )}

      {state.status === "loaded" && state.page.items.length > 0 && (
        <ul aria-label={t.claims.list.title} className="divide-y divide-brand-line overflow-hidden rounded-md border border-brand-line">
          {state.page.items.map((claim) => (
            <li key={claim.id}>
              <ClaimRow claim={claim} references={references} onOpen={onOpenClaim} />
            </li>
          ))}
        </ul>
      )}

      {state.status === "loaded" && (state.page.page > 1 || state.page.page < totalPages) && (
        <nav aria-label={t.claims.list.navigationLabel} className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => setPage(state.page.page - 1)}
            disabled={state.page.page <= 1}
          >
            {t.claims.list.previousPage}
          </Button>
          <span aria-live="polite" className="text-sm text-muted-foreground">
            {t.claims.list.pageLabel(state.page.page, totalPages)}
          </span>
          <Button
            type="button"
            variant="outline"
            onClick={() => setPage(state.page.page + 1)}
            disabled={state.page.page >= totalPages}
          >
            {t.claims.list.nextPage}
          </Button>
        </nav>
      )}
    </section>
  );
}
