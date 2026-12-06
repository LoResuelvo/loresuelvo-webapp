import { describe, expect, it } from "vitest";
import { openClaimIdForJob, proposalIdsWithOpenClaims } from "./claimed-proposals";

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

describe("openClaimIdForJob", () => {
  const job = { workOrderId: 90, serviceProposalId: 12 };

  it("finds a claim filed on the work order or on its proposal", () => {
    expect(openClaimIdForJob([{ id: 3, reference: { kind: "work_order", id: 90 } }], job)).toBe(3);
    expect(openClaimIdForJob([{ id: 4, reference: { kind: "service_proposal", id: 12 } }], job)).toBe(4);
  });

  it("ignores claims about other operations", () => {
    expect(openClaimIdForJob([
      { id: 5, reference: { kind: "work_order", id: 12 } },
      { id: 6, reference: { kind: "job_request", id: 90 } },
    ], job)).toBeNull();
  });
});
