import { useCallback, useEffect, useRef, useState } from "react";
import type { ServiceProposalSummary } from "@/domain/messaging/types";
import type { WorkOrder } from "@/domain/work-order/types";
import type { ClaimReference } from "@/domain/claim/types";
import { jobStage, type JobStage } from "@/domain/work-order/job-stage";
import { proposalIdsWithOpenClaims } from "@/domain/claim/claimed-proposals";
import { listMyWorkOrdersAction } from "@/app/work-orders/actions";
import { listClaimsAction } from "@/app/claims/actions";
import { useResourceUpdate } from "@/infrastructure/notifications/NotificationContext";
import { useClock } from "@/hooks/useClock";

export interface JobProgress {
  readonly workOrder: WorkOrder | null;
  readonly stage: JobStage | null;
  readonly hasOpenClaim: boolean;
}

const OPEN_CLAIM_STATUSES = ["open", "in_review"] as const;

async function loadOpenClaimReferences(): Promise<ClaimReference[]> {
  const pages = await Promise.all(
    OPEN_CLAIM_STATUSES.map((status) => listClaimsAction({ status, limit: 100 })),
  );
  return pages.flatMap((page) => (page.ok ? page.data.items.map((claim) => claim.reference) : []));
}

/**
 * Follows each accepted proposal past acceptance: its work order, the stage the
 * job is in and whether someone opened a claim about it. Missing data degrades
 * to "unknown stage" so the list keeps working when either source fails.
 */
export function useJobProgress(proposals: readonly ServiceProposalSummary[]) {
  const { now } = useClock();
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [claimReferences, setClaimReferences] = useState<ClaimReference[]>([]);
  const requestGenerationRef = useRef(0);

  const reload = useCallback(async () => {
    const generation = ++requestGenerationRef.current;
    const [workOrdersResult, openClaims] = await Promise.all([
      listMyWorkOrdersAction(),
      loadOpenClaimReferences().catch(() => []),
    ]);
    if (generation !== requestGenerationRef.current) return;
    if (workOrdersResult.ok) setWorkOrders(workOrdersResult.workOrders);
    setClaimReferences(openClaims);
  }, []);

  useEffect(() => {
    reload().catch(() => undefined);
    return () => {
      requestGenerationRef.current += 1;
    };
  }, [proposals, reload]);

  useResourceUpdate("work_order", undefined, () => {
    reload().catch(() => undefined);
  });

  const currentTime = now();
  const workOrderByProposal = new Map(workOrders.map((order) => [order.serviceProposalId, order]));
  const claimedProposalIds = proposalIdsWithOpenClaims(claimReferences, workOrders);

  const progressFor = (proposalId: number): JobProgress => {
    const workOrder = workOrderByProposal.get(proposalId) ?? null;
    return {
      workOrder,
      stage: workOrder ? jobStage(workOrder.status, workOrder.scheduledOn, currentTime) : null,
      hasOpenClaim: claimedProposalIds.has(proposalId),
    };
  };

  return { progressFor, reload };
}
