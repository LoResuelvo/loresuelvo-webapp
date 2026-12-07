import type { AwaitingProposal } from "@/domain/provider/awaiting-proposal";
import type { ServiceProposalRepository } from "@/ports/messaging/service-proposal-repository";

export async function getAwaitingProposals(proposals: ServiceProposalRepository): Promise<AwaitingProposal[]> {
  const ownProposals = await proposals.getAll().catch(() => []);
  return ownProposals
    .filter((proposal) => proposal.status === "pending")
    .map((proposal) => ({
      id: proposal.id,
      clientId: proposal.counterpart.id,
      client: `${proposal.counterpart.name} ${proposal.counterpart.surname}`.trim(),
      amountCents: proposal.amountCents,
      sentOn: proposal.createdOn,
    }));
}
