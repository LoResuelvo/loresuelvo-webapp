import type { ClaimSummary } from "@/domain/claim/types";
import { listClaimsAction } from "@/app/claims/actions";

const OPEN_CLAIM_STATUSES = ["open", "in_review"] as const;

export async function loadOpenClaims(): Promise<ClaimSummary[]> {
  const pages = await Promise.all(
    OPEN_CLAIM_STATUSES.map((status) => listClaimsAction({ status, limit: 100 })),
  );
  return pages.flatMap((page) => (page.ok ? page.data.items : []));
}
