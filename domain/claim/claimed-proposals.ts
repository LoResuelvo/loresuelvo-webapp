import type { ClaimReference } from "./types";

/**
 * Service proposals that have a claim still being handled, whether the claim
 * was filed against the proposal itself or against its work order.
 */
export function proposalIdsWithOpenClaims(
  claimReferences: readonly ClaimReference[],
  workOrders: readonly { id: number; serviceProposalId: number }[],
): Set<number> {
  const proposalByWorkOrder = new Map(workOrders.map((order) => [order.id, order.serviceProposalId]));
  const proposalIds = new Set<number>();
  for (const reference of claimReferences) {
    if (reference.kind === "service_proposal") proposalIds.add(reference.id);
    if (reference.kind === "work_order") {
      const proposalId = proposalByWorkOrder.get(reference.id);
      if (proposalId !== undefined) proposalIds.add(proposalId);
    }
  }
  return proposalIds;
}
