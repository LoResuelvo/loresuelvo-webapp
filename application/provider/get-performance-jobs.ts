import type { PerformanceJob, PerformanceJobs } from "@/domain/provider/performance-job";
import type { ServiceProposalRepository } from "@/ports/messaging/service-proposal-repository";
import type { WorkOrderRepository } from "@/ports/work-orders/work-order-repository";

export async function getPerformanceJobs(proposals: ServiceProposalRepository, orders: WorkOrderRepository): Promise<PerformanceJobs> {
  const [ownProposals, ownOrders] = await Promise.all([
    proposals.getAll().catch(() => []),
    orders.listMine().catch(() => []),
  ]);
  const jobs: Record<number, PerformanceJob> = {};
  for (const order of ownOrders) {
    const proposal = ownProposals.find((candidate) => candidate.id === order.serviceProposalId);
    const client = proposal ? `${proposal.counterpart.name} ${proposal.counterpart.surname}`.trim() : "";
    if (proposal && client) {
      jobs[order.id] = {
        client,
        clientId: proposal.counterpart.id,
        clientFirstName: proposal.counterpart.name,
        conversationId: proposal.conversationId,
        description: proposal.description,
        scheduledOn: order.scheduledOn,
      };
    }
  }
  return jobs;
}
