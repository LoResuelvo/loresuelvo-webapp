import { describe, expect, it, vi } from "vitest";
import type { JobRequestRepository, JobRequestSummary } from "@/ports/messaging/job-request-repository";
import { getConversationJobRequest } from "./get-conversation-job-request";

const request: JobRequestSummary = {
  id: 7,
  conversationId: 30,
  title: "Aire acondicionado split no enfría",
  description: "Tira aire a temperatura ambiente.",
  requester: { name: "Lucas", surname: "Pereyra" },
  images: [],
  serviceAddress: { street: "Avenida Corrientes", streetNumber: "4320" },
};

function repositoryReturning(found: JobRequestSummary | null) {
  return {
    create: vi.fn(),
    accept: vi.fn(),
    list: vi.fn(),
    findByConversation: vi.fn().mockResolvedValue(found),
  } satisfies JobRequestRepository;
}

describe("getConversationJobRequest", () => {
  it("returns the request that started the conversation", async () => {
    const repository = repositoryReturning(request);

    await expect(getConversationJobRequest(repository, 30)).resolves.toEqual(request);
    expect(repository.findByConversation).toHaveBeenCalledWith(30);
  });

  it("returns null when the conversation has no request", async () => {
    await expect(getConversationJobRequest(repositoryReturning(null), 30)).resolves.toBeNull();
  });
});
