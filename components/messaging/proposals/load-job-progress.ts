import type { WorkOrder } from "@/domain/work-order/types";
import type { ClaimReference } from "@/domain/claim/types";
import { listMyWorkOrdersAction } from "@/app/work-orders/actions";
import { loadOpenClaims } from "@/components/claims/load-open-claims";

export interface JobProgressSnapshot {
  readonly workOrders: WorkOrder[] | null;
  readonly claimReferences: ClaimReference[];
}

async function loadOpenClaimReferences(): Promise<ClaimReference[]> {
  const claims = await loadOpenClaims();
  return claims.map((claim) => claim.reference);
}

export async function loadJobProgress(): Promise<JobProgressSnapshot> {
  const [workOrdersResult, claimReferences] = await Promise.all([
    listMyWorkOrdersAction(),
    loadOpenClaimReferences().catch(() => []),
  ]);
  return {
    workOrders: workOrdersResult.ok ? workOrdersResult.workOrders : null,
    claimReferences,
  };
}
