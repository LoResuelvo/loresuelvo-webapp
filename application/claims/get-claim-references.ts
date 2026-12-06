import type { ClaimReference, ClaimReferenceContext } from "@/domain/claim/types";
import type { WorkOrder } from "@/domain/work-order/types";
import type { ServiceProposalSummary } from "@/domain/messaging/types";
import type { JobRequestRepository } from "@/ports/messaging/job-request-repository";
import type { ServiceProposalRepository } from "@/ports/messaging/service-proposal-repository";
import type { WorkOrderRepository } from "@/ports/work-orders/work-order-repository";

export interface ClaimReferenceDetails {
  readonly reference: ClaimReference;
  readonly context: ClaimReferenceContext;
}

function getPersonName(person: { name: string; surname: string }): string | undefined {
  const fullName = [person.name, person.surname]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ");
  return fullName || undefined;
}

async function loadWorkOrders(orders: WorkOrderRepository, requestedWorkOrderId?: number): Promise<WorkOrder[]> {
  const mine = await orders.listMine().catch(() => []);
  if (requestedWorkOrderId === undefined || mine.some((order) => order.id === requestedWorkOrderId)) return mine;

  const requested = await orders.getById(requestedWorkOrderId);
  return requested ? [...mine, requested] : mine;
}

function toWorkOrderReference(order: WorkOrder, proposals: ServiceProposalSummary[]): ClaimReferenceDetails {
  const linkedProposal = proposals.find((proposal) => proposal.id === order.serviceProposalId);
  const linkedPerson = linkedProposal ? getPersonName(linkedProposal.counterpart) : undefined;

  return {
    reference: { kind: "work_order", id: order.id },
    context: {
      title: order.description,
      scheduledOn: order.scheduledOn,
      status: order.status,
      proposalId: order.serviceProposalId,
      ...(linkedPerson ? { person: linkedPerson, personRole: "counterpart" as const } : {}),
    },
  };
}

export async function getClaimReferences(
  requests: JobRequestRepository,
  proposals: ServiceProposalRepository,
  orders: WorkOrderRepository,
  requestedWorkOrderId?: number,
): Promise<ClaimReferenceDetails[]> {
  const [pendingRequests, ownProposals, ownOrders] = await Promise.all([
    requests.list(),
    proposals.getAll(),
    loadWorkOrders(orders, requestedWorkOrderId),
  ]);

  return [
    ...pendingRequests.map((request) => ({
      reference: { kind: "job_request" as const, id: request.id },
      context: {
        title: request.title,
        description: request.description,
        person: getPersonName(request.requester),
        personRole: "requester" as const,
      },
    })),
    ...ownProposals.map((proposal) => ({
      reference: { kind: "service_proposal" as const, id: proposal.id },
      context: {
        title: proposal.description,
        scheduledOn: proposal.scheduledOn,
        status: proposal.status,
        person: getPersonName(proposal.counterpart),
        personRole: "counterpart" as const,
      },
    })),
    ...ownOrders.map((order) => toWorkOrderReference(order, ownProposals)),
  ];
}
