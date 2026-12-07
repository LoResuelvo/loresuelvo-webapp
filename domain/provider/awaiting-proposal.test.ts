import { describe, expect, it } from "vitest";
import { awaitingProposalsSentIn, daysWaiting, isStale, type AwaitingProposal } from "./awaiting-proposal";

const proposal = (id: number, sentOn: string): AwaitingProposal => ({ id, clientId: id, client: `Cliente ${id}`, amountCents: 100000, sentOn });

describe("awaiting proposals", () => {
  it("keeps the proposals sent within the period, oldest first", () => {
    const proposals = [
      proposal(1, "2026-08-20T10:00:00Z"),
      proposal(2, "2026-07-31T10:00:00Z"),
      proposal(3, "2026-08-03T10:00:00Z"),
      proposal(4, "2026-08-31T03:00:00Z"),
    ];

    const sent = awaitingProposalsSentIn(proposals, { from: "2026-08-01T00:00:00-03:00", to: "2026-08-31T00:00:00-03:00" });

    expect(sent.map(({ id }) => id)).toEqual([3, 1]);
  });

  it("counts whole days since the proposal was sent", () => {
    const sent = proposal(1, "2026-08-01T10:00:00Z");
    expect(daysWaiting(sent, new Date("2026-08-01T20:00:00Z"))).toBe(0);
    expect(daysWaiting(sent, new Date("2026-08-08T11:00:00Z"))).toBe(7);
  });

  it("marks a week of waiting as stale", () => {
    expect(isStale(6)).toBe(false);
    expect(isStale(7)).toBe(true);
  });
});
