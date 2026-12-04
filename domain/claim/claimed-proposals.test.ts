import { describe, expect, it } from "vitest";
import { proposalIdsWithOpenClaims } from "./claimed-proposals";

describe("proposalIdsWithOpenClaims", () => {
  it("links claims on a proposal or on its work order to the proposal", () => {
    const ids = proposalIdsWithOpenClaims(
      [
        { kind: "service_proposal", id: 7 },
        { kind: "work_order", id: 90 },
        { kind: "work_order", id: 404 },
        { kind: "job_request", id: 3 },
        { kind: "payment_intent", id: "pi_1" },
      ],
      [{ id: 90, serviceProposalId: 12 }],
    );
    expect([...ids].sort((a, b) => a - b)).toEqual([7, 12]);
  });
});
