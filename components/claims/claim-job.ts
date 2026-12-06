import type { ClaimReference, ClaimReferenceContext, ClaimReferenceOption } from "@/domain/claim/types";
import { t } from "@/infrastructure/i18n/translations";
import { formatLongDate } from "@/lib/date/date-utils";

export interface ClaimJobDescription {
  readonly title: string;
  readonly detail?: string;
}

const PICKER_ORDER: Record<ClaimReference["kind"], number> = {
  work_order: 0,
  service_proposal: 1,
  job_request: 2,
  payment_intent: 3,
};

function referenceKindLabel(reference: ClaimReference): string {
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

function jobDetail(context: ClaimReferenceContext): string {
  const day = context.scheduledOn ? formatLongDate(context.scheduledOn).toLowerCase() : "";
  return day || context.title;
}

export function findClaimJob(
  references: readonly ClaimReferenceOption[],
  reference: ClaimReference,
): ClaimReferenceContext | undefined {
  return references.find(
    (option) => option.reference.kind === reference.kind && option.reference.id === reference.id,
  )?.context;
}

export function describeClaimJob(
  references: readonly ClaimReferenceOption[],
  reference: ClaimReference,
): ClaimJobDescription {
  const context = findClaimJob(references, reference);
  if (!context) return { title: `${referenceKindLabel(reference)} #${reference.id}` };

  return {
    title: context.person ? t.claims.jobWith(context.person) : context.title,
    detail: jobDetail(context),
  };
}

export function claimJobOptionLabel(option: ClaimReferenceOption): string {
  const { context } = option;
  return [context.person ?? context.title, jobDetail(context)].join(" · ");
}

export function claimablePickerOptions(
  references: readonly ClaimReferenceOption[],
  selectedValue?: string,
): ClaimReferenceOption[] {
  const proposalsWithOrder = new Set(
    references.flatMap((option) => option.context.proposalId ?? []),
  );

  return references
    .filter((option) =>
      option.value === selectedValue
      || option.reference.kind !== "service_proposal"
      || !proposalsWithOrder.has(option.reference.id))
    .sort((first, second) => PICKER_ORDER[first.reference.kind] - PICKER_ORDER[second.reference.kind]);
}
