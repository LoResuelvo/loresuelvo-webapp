import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ConversationDetailInfo, ServiceProposalSummary } from "@/domain/messaging/types";
import { usePreloadedConversationLoaders } from "./usePreloadedConversationLoaders";
import type { PreloadedConversation } from "./preloaded-conversation";

const detail = { id: 7 } as unknown as ConversationDetailInfo;
const proposals: ServiceProposalSummary[] = [];

function createLoaders() {
  return {
    getConversationDetail: vi.fn(async () => detail),
    getJobRequest: vi.fn(async () => ({ id: 1 })),
    getServiceProposals: vi.fn(async () => proposals),
  };
}

function preloadedFor(conversationId: string): PreloadedConversation<{ id: number }> {
  return {
    conversationId,
    detail: Promise.resolve(detail),
    jobRequest: Promise.resolve({ id: 99 }),
    serviceProposals: Promise.resolve(proposals),
  };
}

describe("usePreloadedConversationLoaders", () => {
  it("serves the preloaded conversation once and then asks the server again", async () => {
    const loaders = createLoaders();
    const preloaded = preloadedFor("7");
    const { result } = renderHook(() => usePreloadedConversationLoaders(loaders, preloaded));

    await expect(result.current.getConversationDetail("7")).resolves.toBe(detail);
    await expect(result.current.getJobRequest("7")).resolves.toEqual({ id: 99 });
    await expect(result.current.getServiceProposals()).resolves.toBe(proposals);
    expect(loaders.getConversationDetail).not.toHaveBeenCalled();

    await result.current.getConversationDetail("7");
    await result.current.getJobRequest("7");
    await result.current.getServiceProposals();
    expect(loaders.getConversationDetail).toHaveBeenCalledWith("7");
    expect(loaders.getJobRequest).toHaveBeenCalledWith("7");
    expect(loaders.getServiceProposals).toHaveBeenCalledTimes(1);
  });

  it("turns server thenables into chainable promises", async () => {
    const serverThenable = {
      then(onFulfilled: (value: ConversationDetailInfo) => void) {
        onFulfilled(detail);
      },
    } as unknown as Promise<ConversationDetailInfo>;
    const { result } = renderHook(() => usePreloadedConversationLoaders(createLoaders(), {
      ...preloadedFor("7"),
      detail: serverThenable,
    }));

    const loaded = await result.current.getConversationDetail("7").then((value) => value).catch(() => null);
    expect(loaded).toBe(detail);
  });

  it("asks the server for a conversation that was not preloaded", async () => {
    const loaders = createLoaders();
    const { result } = renderHook(() => usePreloadedConversationLoaders(loaders, preloadedFor("7")));

    await result.current.getConversationDetail("8");
    await result.current.getJobRequest("8");

    expect(loaders.getConversationDetail).toHaveBeenCalledWith("8");
    expect(loaders.getJobRequest).toHaveBeenCalledWith("8");
  });

  it("keeps the original loaders when nothing was preloaded", () => {
    const loaders = createLoaders();
    const { result } = renderHook(() => usePreloadedConversationLoaders(loaders));

    expect(result.current.getConversationDetail).toBe(loaders.getConversationDetail);
    expect(result.current.getJobRequest).toBe(loaders.getJobRequest);
    expect(result.current.getServiceProposals).toBe(loaders.getServiceProposals);
  });
});
