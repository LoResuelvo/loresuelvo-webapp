import { t } from "@/infrastructure/i18n/translations";
import type { JobStage, ProposalStatus } from "@/domain/work-order/job-stage";

export type JobStatusVariant = "neutral" | "info" | "pending" | "success" | "danger";

export interface JobStatusBadge {
  readonly label: string;
  readonly variant: JobStatusVariant;
}

export function jobStatusBadge(
  proposalStatus: ProposalStatus,
  stage: JobStage | null,
  isProvider: boolean,
): JobStatusBadge {
  const copy = t.serviceProposals.jobs.status;
  if (proposalStatus === "pending") return { label: copy.pending(isProvider), variant: isProvider ? "neutral" : "pending" };
  if (proposalStatus === "rejected") return { label: copy.rejected, variant: "danger" };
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
