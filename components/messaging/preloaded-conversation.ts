import type { ConversationDetailInfo, ServiceProposalSummary } from "@/domain/messaging/types";

export interface ConversationLoaders<TRequest> {
  getConversationDetail: (conversationId: string) => Promise<ConversationDetailInfo>;
  getJobRequest: (conversationId: string) => Promise<TRequest | null>;
  getServiceProposals: () => Promise<ServiceProposalSummary[]>;
}

export interface PreloadedConversation<TRequest> {
  readonly conversationId: string;
  readonly detail: Promise<ConversationDetailInfo>;
  readonly jobRequest: Promise<TRequest | null>;
  readonly serviceProposals: Promise<ServiceProposalSummary[]>;
}

export function preloadConversation<TRequest>(
  contactId: string | undefined,
  loaders: ConversationLoaders<TRequest>,
): PreloadedConversation<TRequest> | undefined {
  const conversationId = contactId?.replace("conv-", "");
  if (!conversationId || !/^\d+$/.test(conversationId)) return undefined;

  return {
    conversationId,
    detail: loaders.getConversationDetail(conversationId),
    jobRequest: loaders.getJobRequest(conversationId),
    serviceProposals: loaders.getServiceProposals(),
  };
}
