import type { Ref } from "react";
import { Button } from "@/components/ui/button";
import type { ClaimReference, ClaimReferenceOption, ClaimReferenceStatus } from "@/domain/claim/types";
import { t } from "@/infrastructure/i18n/translations";
import { formatDateTime } from "@/lib/date/date-utils";


function getReferenceKindLabel(reference: ClaimReference): string {
  switch (reference.kind) {
    case "job_request":
      return t.claims.requestReference;
    case "service_proposal":
      return t.claims.proposalReference;
    case "work_order":
      return t.claims.orderReference;
    case "payment_intent":
      return t.claims.paymentReference;
  }
}

/** Readable name of the operation a claim is about, e.g. "Solicitud #47". */
export function formatClaimOperation(reference: ClaimReference): string {
  return `${getReferenceKindLabel(reference)} #${reference.id}`;
}

function getStatusLabel(status: ClaimReferenceStatus): string {
  return t.claims.referenceStatuses[status];
}

function getPersonLabel(option: ClaimReferenceOption): string {
  if (option.context.personRole === "requester") return t.claims.referenceRequester;
  if (option.context.personRole === "counterpart") return t.claims.referenceCounterpart;
  return t.claims.referencePerson;
}

function formatScheduledOn(value: string): string {
  return formatDateTime(value) || value;
}

function truncate(text: string, maxLength: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength).trimEnd()}…`;
}

export function formatClaimReferenceLabel(option: ClaimReferenceOption): string {
  const { context, reference } = option;
  const parts = [`${getReferenceKindLabel(reference)}: ${truncate(context.title, 50)}`];

  if (context.description && context.description !== context.title) {
    parts.push(truncate(context.description, 40));
  }
  if (context.person) {
    parts.push(`${getPersonLabel(option)}: ${truncate(context.person, 30)}`);
  }
  if (context.scheduledOn) {
    parts.push(`${t.claims.referenceDate}: ${formatScheduledOn(context.scheduledOn)}`);
  }
  if (context.status) {
    parts.push(`${t.claims.referenceStatus}: ${getStatusLabel(context.status)}`);
  }
  parts.push(t.claims.referenceNumber(reference.id));

  return parts.join(" · ");
}

export interface ClaimReferenceSummaryProps {
  option: ClaimReferenceOption;
  canChangeReference?: boolean;
  disabled?: boolean;
  onChangeReference?: () => void;
  changeReferenceButtonRef?: Ref<HTMLButtonElement>;
}

export function ClaimReferenceSummary({
  option,
  canChangeReference = false,
  disabled = false,
  onChangeReference,
  changeReferenceButtonRef,
}: ClaimReferenceSummaryProps) {
  const { context, reference } = option;

  return (
    <section
      aria-labelledby="claim-reference-context-heading"
      className="space-y-3 rounded-md border border-brand-line bg-brand-neutral/30 p-4"
      data-testid="claim-reference-context"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="claim-reference-context-heading" className="text-caption font-medium text-muted-foreground">
            {t.claims.referenceContextTitle}
          </h2>
        </div>
        {canChangeReference && onChangeReference && (
          <Button
            ref={changeReferenceButtonRef}
            type="button"
            variant="outline"
            onClick={onChangeReference}
            disabled={disabled}
          >
            {t.claims.changeReference}
          </Button>
        )}
      </div>

      <div className="space-y-1">
        <p className="line-clamp-2 break-words font-semibold text-foreground" title={context.title}>{context.title}</p>
        {context.description && context.description !== context.title && (
          <p className="line-clamp-2 break-words text-sm text-foreground" title={context.description}>{context.description}</p>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        {getReferenceKindLabel(reference)} · {t.claims.referenceNumber(reference.id)}
      </p>

      {(context.person || context.scheduledOn || context.status) && (
        <dl className="grid gap-3 border-t border-border pt-3 sm:grid-cols-3">
          {context.person && (
            <div className="min-w-0">
              <dt className="text-xs font-medium text-muted-foreground">
                {getPersonLabel(option)}
              </dt>
              <dd className="mt-1 break-words text-sm text-foreground">{context.person}</dd>
            </div>
          )}
          {context.scheduledOn && (
            <div className="min-w-0">
              <dt className="text-xs font-medium text-muted-foreground">
                {t.claims.referenceDate}
              </dt>
              <dd className="mt-1 break-words text-sm text-foreground">
                {formatScheduledOn(context.scheduledOn)}
              </dd>
            </div>
          )}
          {context.status && (
            <div className="min-w-0">
              <dt className="text-xs font-medium text-muted-foreground">
                {t.claims.referenceStatus}
              </dt>
              <dd className="mt-1 break-words text-sm text-foreground">
                {getStatusLabel(context.status)}
              </dd>
            </div>
          )}
        </dl>
      )}
    </section>
  );
}
