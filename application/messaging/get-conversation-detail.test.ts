import { describe, expect, it, vi } from "vitest";
import { getConversationDetail, getJobRequestForConversation } from "./get-conversation-detail";
import { ConversationQueryRepository } from "@/ports/messaging/conversation-query-repository";
import { JobRequestRepository, JobRequestSummary } from "@/ports/messaging/job-request-repository";
import { ConversationDetailInfo } from "@/domain/messaging/types";

describe("get-conversation-detail", () => {
  const mockConversationDetail: ConversationDetailInfo = {
    id: 123,
    status: "active",
    counterpart: { id: 1, role: "provider", name: "A", surname: "B", categoryName: "X" },
    messages: [],
    updatedOn: "2026-06-16T12:00:00Z",
  };

  const mockJobRequests: JobRequestSummary[] = [
    {
      id: 1,
      conversationId: 123,
      title: "Title",
      description: "Desc",
      requester: {
        name: "John",
        surname: "Doe",
      },
      images: [],
    },
  ];

  const mockConversationRepository: ConversationQueryRepository = {
    getById: vi.fn(),
    getConsumerConversations: vi.fn(),
    getProviderConversations: vi.fn(),
  };

  const mockJobRequestRepository: JobRequestRepository = {
    list: vi.fn(),
    create: vi.fn(),
    accept: vi.fn(),
    findByConversation: vi.fn(),
  };

  describe("getConversationDetail", () => {
    it("gets the conversation detail by ID successfully", async () => {
      vi.mocked(mockConversationRepository.getById).mockResolvedValue(mockConversationDetail);

      const res = await getConversationDetail(mockConversationRepository, "123");
      expect(res).toEqual(mockConversationDetail);
      expect(mockConversationRepository.getById).toHaveBeenCalledWith("123");
    });
  });

  describe("getJobRequestForConversation", () => {
    it("finds the corresponding job request for the conversation successfully", async () => {
      vi.mocked(mockJobRequestRepository.list).mockResolvedValue(mockJobRequests);

      const res = await getJobRequestForConversation(mockJobRequestRepository, "123");
      expect(res).toEqual(mockJobRequests[0]);
    });

    it("returns null if no matching job request is found", async () => {
      vi.mocked(mockJobRequestRepository.list).mockResolvedValue(mockJobRequests);

      const res = await getJobRequestForConversation(mockJobRequestRepository, "999");
      expect(res).toBeNull();
    });

    it("propagates the error when the repository fails", async () => {
      vi.mocked(mockJobRequestRepository.list).mockRejectedValue(new Error("Network error"));

      await expect(getJobRequestForConversation(mockJobRequestRepository, "123")).rejects.toThrow("Network error");
    });
  });
});
