import type { ServiceProposalSummary } from "@/domain/messaging/types";
import type { WorkOrderDetail } from "@/domain/work-order/types";

/**
 * Hiring flow as seen by both parties:
 * Solicitud → Propuesta → Seña → Trabajo → Saldo → Reseña.
 */
export const HIRING_STEPS = ["request", "proposal", "deposit", "work", "balance", "review"] as const;

export type HiringStep = (typeof HIRING_STEPS)[number];

export type HiringStepState = "done" | "current" | "upcoming";

export interface HiringProgressItem {
  step: HiringStep;
  state: HiringStepState;
}

/** Current step, or "completed" when every step is done. */
export type HiringProgressPosition = HiringStep | "completed";

export function getHiringPositionForProposal(
  proposal: Pick<ServiceProposalSummary, "status">,
): HiringProgressPosition {
  switch (proposal.status) {
    case "pending":
      return "deposit";
    case "accepted":
      return "work";
    default:
      return "proposal";
  }
}

export function getHiringPositionForWorkOrder(
  order: Pick<WorkOrderDetail, "status" | "review">,
): HiringProgressPosition {
  switch (order.status) {
    case "awaiting_payment":
      return "balance";
    case "paid":
      return order.review ? "completed" : "review";
    default:
      return "work";
  }
}

export function buildHiringProgress(position: HiringProgressPosition): HiringProgressItem[] {
  const currentIndex = position === "completed" ? HIRING_STEPS.length : HIRING_STEPS.indexOf(position);

  return HIRING_STEPS.map((step, index) => ({
    step,
    state: index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming",
  }));
}
