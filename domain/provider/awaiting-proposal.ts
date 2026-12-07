export interface AwaitingProposal {
  readonly id: number;
  readonly clientId: number;
  readonly client: string;
  readonly amountCents: number;
  readonly sentOn: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const STALE_AFTER_DAYS = 7;

export function awaitingProposalsSentIn(
  proposals: readonly AwaitingProposal[],
  period: { readonly from: string; readonly to: string },
): AwaitingProposal[] {
  const from = new Date(period.from).getTime();
  const to = new Date(period.to).getTime();
  return proposals
    .filter((proposal) => {
      const sent = new Date(proposal.sentOn).getTime();
      return sent >= from && sent < to;
    })
    .sort((a, b) => new Date(a.sentOn).getTime() - new Date(b.sentOn).getTime());
}

export function daysWaiting(proposal: AwaitingProposal, now: Date): number {
  return Math.max(0, Math.floor((now.getTime() - new Date(proposal.sentOn).getTime()) / DAY_MS));
}

export function isStale(days: number): boolean {
  return days >= STALE_AFTER_DAYS;
}
