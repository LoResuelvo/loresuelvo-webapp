import { describe, expect, it } from "vitest";
import {
  buildHiringProgress,
  getHiringPositionForProposal,
  getHiringPositionForWorkOrder,
} from "./hiring-progress";

describe("getHiringPositionForProposal", () => {
  it("waits for the deposit while the proposal is pending", () => {
    expect(getHiringPositionForProposal({ status: "pending" })).toBe("deposit");
  });

  it("moves to the work once the proposal is accepted", () => {
    expect(getHiringPositionForProposal({ status: "accepted" })).toBe("work");
  });

  it("stays on the proposal when it was rejected", () => {
    expect(getHiringPositionForProposal({ status: "rejected" })).toBe("proposal");
  });
});

describe("getHiringPositionForWorkOrder", () => {
  it("maps each work order status to its step", () => {
    expect(getHiringPositionForWorkOrder({ status: "scheduled" })).toBe("work");
    expect(getHiringPositionForWorkOrder({ status: "awaiting_payment" })).toBe("balance");
    expect(getHiringPositionForWorkOrder({ status: "paid" })).toBe("review");
  });

  it("is completed once the paid order has a review", () => {
    expect(getHiringPositionForWorkOrder({ status: "paid", review: { rating: 5 } })).toBe("completed");
  });
});

describe("buildHiringProgress", () => {
  it("marks previous steps done, the current one and the upcoming ones", () => {
    expect(buildHiringProgress("deposit")).toEqual([
      { step: "request", state: "done" },
      { step: "proposal", state: "done" },
      { step: "deposit", state: "current" },
      { step: "work", state: "upcoming" },
      { step: "balance", state: "upcoming" },
      { step: "review", state: "upcoming" },
    ]);
  });

  it("marks every step done when completed", () => {
    expect(buildHiringProgress("completed").every((item) => item.state === "done")).toBe(true);
  });
});
