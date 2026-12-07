import { describe, expect, it } from "vitest";
import type { ServiceProposalRepository } from "@/ports/messaging/service-proposal-repository";
import type { WorkOrderRepository } from "@/ports/work-orders/work-order-repository";
import type { ServiceProposalSummary } from "@/domain/messaging/types";
import type { WorkOrder } from "@/domain/work-order/types";
import { getPerformanceJobs } from "./get-performance-jobs";

const proposal = { id: 7, conversationId: 12, description: "Recarga de gas", counterpart: { id: 3, role: "consumer", name: "Lucía", surname: "Fernández" } } as ServiceProposalSummary;
const order = { id: 40, serviceProposalId: 7, scheduledOn: "2026-11-14T13:00:00Z" } as WorkOrder;
const orphan = { id: 41, serviceProposalId: 99, scheduledOn: "2026-11-15T13:00:00Z" } as WorkOrder;

function repositories(proposals: Promise<ServiceProposalSummary[]>, orders: Promise<WorkOrder[]>) {
  return [{ getAll: () => proposals } as unknown as ServiceProposalRepository, { listMine: () => orders } as unknown as WorkOrderRepository] as const;
}

describe("getPerformanceJobs", () => {
  it("names each work order after the client of its proposal", async () => {
    const jobs = await getPerformanceJobs(...repositories(Promise.resolve([proposal]), Promise.resolve([order, orphan])));
    expect(jobs).toEqual({ 40: { client: "Lucía Fernández", clientId: 3, clientFirstName: "Lucía", conversationId: 12, description: "Recarga de gas", scheduledOn: "2026-11-14T13:00:00Z" } });
  });

  it("returns no names when the jobs cannot be loaded", async () => {
    const jobs = await getPerformanceJobs(...repositories(Promise.reject(new Error("down")), Promise.reject(new Error("down"))));
    expect(jobs).toEqual({});
  });
});
