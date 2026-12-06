import { describe, expect, it } from "vitest";
import { jobsAwaitingPayment } from "./awaiting-payment";
import type { ServiceProposalSummary } from "@/domain/messaging/types";
import type { WorkOrder } from "./types";

function proposal(id: number, scheduledOn: string, remainingServiceBalanceCents?: number): ServiceProposalSummary {
  return {
    id,
    conversationId: id,
    amountCents: 100000,
    scheduledOn,
    description: `Trabajo ${id}`,
    estimatedDurationMinutes: 60,
    status: "accepted",
    createdOn: "2026-11-01T00:00:00Z",
    counterpart: { id, role: "consumer", name: "Cliente", surname: String(id) },
    ...(remainingServiceBalanceCents === undefined
      ? {}
      : { bookingTerms: { remainingServiceBalanceCents } as ServiceProposalSummary["bookingTerms"] }),
  };
}

function order(serviceProposalId: number, status: WorkOrder["status"]): WorkOrder {
  return {
    id: serviceProposalId * 10,
    serviceProposalId,
    status,
    amountCents: 100000,
    scheduledOn: "2026-11-01T00:00:00Z",
    description: "",
    acceptedOn: "2026-11-01T00:00:00Z",
  };
}

describe("jobsAwaitingPayment", () => {
  it("lists the finished jobs whose client still owes the balance, oldest first", () => {
    const proposals = [
      proposal(1, "2026-12-01T12:00:00Z", 82400),
      proposal(2, "2026-11-20T12:00:00Z"),
      proposal(3, "2026-12-09T12:00:00Z", 50000),
    ];
    const orders = [order(1, "awaiting_payment"), order(2, "awaiting_payment"), order(3, "scheduled")];

    expect(jobsAwaitingPayment(proposals, orders).map(({ proposal, balanceCents }) => [proposal.id, balanceCents])).toEqual([
      [2, 100000],
      [1, 82400],
    ]);
  });
});
