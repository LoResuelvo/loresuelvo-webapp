import { api } from "@/infrastructure/api/base-client";
import type { ApiAiConversation, ApiAiConversationDetail } from "@/infrastructure/api/types";
import type { AiChatRepository } from "@/ports/consumer/ai-chat-repository";
import { AiConversationContact, AiConversationDetail, AiJobRequestResult } from "@/domain/messaging/types";
import { mapApiToAiConversationContact, mapApiToAiConversationDetail } from "./ai-chat-mapper";

const ASSISTANT_REPLY_TIMEOUT_MS = 120000;

interface AssistantMessageBody {
  content?: string;
  image_file_ids?: string[];
}

function assistantMessageBody(content: string, imageFileIds?: string[]): AssistantMessageBody {
  return {
    ...(content ? { content } : {}),
    ...(imageFileIds?.length ? { image_file_ids: imageFileIds } : {}),
  };
}

export class ApiAiChatRepository implements AiChatRepository {
  async getConversations(): Promise<AiConversationContact[]> {
    const data = await api.get<ApiAiConversation[]>("/chatbot/conversations");
    return data.map(mapApiToAiConversationContact);
  }

  async getById(id: string): Promise<AiConversationDetail> {
    const data = await api.get<ApiAiConversationDetail>(`/conversations/${id}`);
    return mapApiToAiConversationDetail(data);
  }

  async create(content: string, imageFileIds?: string[]): Promise<AiConversationDetail> {
    const body = assistantMessageBody(content, imageFileIds);
    const data = await api.post<ApiAiConversationDetail>("/chatbot/conversations", body, {
      timeoutMs: ASSISTANT_REPLY_TIMEOUT_MS,
    });
    return mapApiToAiConversationDetail(data);
  }

  async sendMessage(conversationId: string, content: string, imageFileIds?: string[]): Promise<AiConversationDetail> {
    const body = assistantMessageBody(content, imageFileIds);
    const data = await api.post<ApiAiConversationDetail>(
      `/chatbot/conversations/${conversationId}/messages`,
      body,
      { timeoutMs: ASSISTANT_REPLY_TIMEOUT_MS }
    );
    return mapApiToAiConversationDetail(data);
  }

  async createJobRequest(conversationId: string, providerId: number): Promise<AiJobRequestResult> {
    const data = await api.post<{
      id: number;
      conversation_id: number;
      title: string;
      description: string;
    }>(`/chatbot/conversations/${conversationId}/job-requests`, {
      provider_id: providerId,
    });
    return {
      id: data.id,
      conversationId: data.conversation_id,
      title: data.title,
      description: data.description,
    };
  }
}
