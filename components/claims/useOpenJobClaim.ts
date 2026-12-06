import { useEffect, useState } from "react";
import type { ClaimSummary } from "@/domain/claim/types";
import { openClaimIdForJob } from "@/domain/claim/claimed-proposals";
import { loadOpenClaims } from "./load-open-claims";

export interface ClaimableJob {
  readonly workOrderId: number;
  readonly serviceProposalId: number;
}

export function useOpenJobClaim(job: ClaimableJob | null): number | null {
  const [openClaims, setOpenClaims] = useState<ClaimSummary[]>([]);
  const workOrderId = job?.workOrderId;

  useEffect(() => {
    if (workOrderId === undefined) return;
    let isCurrent = true;
    loadOpenClaims()
      .then((claims) => {
        if (isCurrent) setOpenClaims(claims);
      })
      .catch(() => undefined);
    return () => {
      isCurrent = false;
    };
  }, [workOrderId]);

  return job ? openClaimIdForJob(openClaims, job) : null;
}
