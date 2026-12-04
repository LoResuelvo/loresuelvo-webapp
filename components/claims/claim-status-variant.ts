import type { BadgeProps } from "@/components/ui/badge";
import type { ClaimStatus } from "@/domain/claim/types";

/** How each claim status reads to its participant: submitted, being reviewed, closed in favor, or closed. */
export const claimStatusVariant: Record<ClaimStatus, BadgeProps["variant"]> = {
  open: "info",
  in_review: "pending",
  resolved: "success",
  dismissed: "neutral",
};
