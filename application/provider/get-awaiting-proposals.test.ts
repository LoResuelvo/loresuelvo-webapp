import { describe, expect, it } from "vitest";
import type { ServiceProposalRepository } from "@/ports/messaging/service-proposal-repository";
import type { ServiceProposalSummary } from "@/domain/messaging/types";
import { getAwaitingProposals } from "./get-awaiting-proposals";

const summary = (id: number, status: ServiceProposalSummary["status"]) => ({
  id,
  status,
  amountCents: 4500000,
  createdOn: "2026-08-03T10:00:00Z",
  counterpart: { id: 9, role: "consumer", name: "Juan", surname: "Pérez" },
}) as ServiceProposalSummary;

function repository(result: Promise<ServiceProposalSummary[]>) {
  return { getAll: () => result } as unknown as ServiceProposalRepository;
}

describe("getAwaitingProposals", () => {
  it("returns only the proposals the client has not answered", async () => {
    const proposals = await getAwaitingProposals(repository(Promise.resolve([summary(1, "pending"), summary(2, "accepted"), summary(3, "rejected")])));

    expect(proposals).toEqual([{ id: 1, clientId: 9, client: "Juan Pérez", amountCents: 4500000, sentOn: "2026-08-03T10:00:00Z" }]);
  });

  it("returns nothing when the proposals cannot be loaded", async () => {
    expect(await getAwaitingProposals(repository(Promise.reject(new Error("down"))))).toEqual([]);
  });
});
