"use client";

import { useMemo } from "react";
import type { ConversationLoaders, PreloadedConversation } from "./preloaded-conversation";

export function usePreloadedConversationLoaders<TRequest>(
  loaders: ConversationLoaders<TRequest>,
  preloaded?: PreloadedConversation<TRequest>,
): ConversationLoaders<TRequest> {
  const { getConversationDetail, getJobRequest, getServiceProposals } = loaders;

  return useMemo(() => {
    if (!preloaded) return { getConversationDetail, getJobRequest, getServiceProposals };

    const unused = { detail: true, jobRequest: true, serviceProposals: true };
    return {
      getConversationDetail: (conversationId: string) => {
        if (!unused.detail || conversationId !== preloaded.conversationId) return getConversationDetail(conversationId);
        unused.detail = false;
        return Promise.resolve(preloaded.detail);
      },
      getJobRequest: (conversationId: string) => {
        if (!unused.jobRequest || conversationId !== preloaded.conversationId) return getJobRequest(conversationId);
        unused.jobRequest = false;
        return Promise.resolve(preloaded.jobRequest);
      },
      getServiceProposals: () => {
        if (!unused.serviceProposals) return getServiceProposals();
        unused.serviceProposals = false;
        return Promise.resolve(preloaded.serviceProposals);
      },
    };
  }, [preloaded, getConversationDetail, getJobRequest, getServiceProposals]);
}
