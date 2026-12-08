import { useCallback, useEffect, useRef, useState } from "react";
import type { ServiceProposalSummary } from "@/domain/messaging/types";
import type { WorkOrder } from "@/domain/work-order/types";
import type { ClaimReference } from "@/domain/claim/types";
import { jobStage, type JobStage } from "@/domain/work-order/job-stage";
import { proposalIdsWithOpenClaims } from "@/domain/claim/claimed-proposals";
import { useResourceUpdate } from "@/infrastructure/notifications/NotificationContext";
import { useClock } from "@/hooks/useClock";
import { loadJobProgress, type JobProgressSnapshot } from "./load-job-progress";

export interface JobProgress {
  readonly workOrder: WorkOrder | null;
  readonly stage: JobStage | null;
  readonly hasOpenClaim: boolean;
}

/**
 * Follows each accepted proposal past acceptance: its work order, the stage the
 * job is in and whether someone opened a claim about it. Missing data degrades
 * to "unknown stage" so the list keeps working when either source fails.
 */
export function useJobProgress(
  proposals: readonly ServiceProposalSummary[],
  initialProgress?: Promise<JobProgressSnapshot>,
) {
  const { now } = useClock();
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [claimReferences, setClaimReferences] = useState<ClaimReference[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const requestGenerationRef = useRef(0);
  const initialProposalsRef = useRef(proposals);

  const applyProgress = useCallback(async (pendingProgress: Promise<JobProgressSnapshot>) => {
    const generation = ++requestGenerationRef.current;
    const progress = await pendingProgress;
    if (generation !== requestGenerationRef.current) return;
    if (progress.workOrders) setWorkOrders(progress.workOrders);
    setClaimReferences(progress.claimReferences);
    setIsLoaded(true);
  }, []);

  const reload = useCallback(() => applyProgress(loadJobProgress()), [applyProgress]);

  useEffect(() => {
    const preloaded = proposals === initialProposalsRef.current ? initialProgress : undefined;
    (preloaded ? applyProgress(preloaded) : reload()).catch(() => setIsLoaded(true));
    return () => {
      requestGenerationRef.current += 1;
    };
  }, [proposals, initialProgress, applyProgress, reload]);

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

  return { progressFor, reload, isLoaded };
}
