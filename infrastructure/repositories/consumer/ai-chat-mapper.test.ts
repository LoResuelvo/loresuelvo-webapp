import { describe, it, expect } from "vitest";
import {
  mapApiToAiConversationContact,
  mapApiToAiConversationDetail,
  mapApiToAiMessage,
  mapApiToRecommendedProvider,
} from "./ai-chat-mapper";

describe("ai-chat-mapper", () => {
  describe("mapApiToAiConversationContact", () => {
    it("should map api conversation to domain contact", () => {
      const api = {
        id: 1,
        status: "active",
        title: "Pérdida de agua",
        last_message: {
          id: 2,
          sender_role: "chatbot",
          content: "Revisá el sifón",
          created_on: "2026-06-18T12:00:00Z",
        },
        updated_on: "2026-06-18T12:00:00Z",
      };

      const result = mapApiToAiConversationContact(api);

      expect(result.id).toBe("1");
      expect(result.title).toBe("Pérdida de agua");
      expect(result.lastMessage).toBe("Revisá el sifón");
      expect(result.lastMessageAt).toBeTruthy();
    });

    it("should handle missing last_message", () => {
      const api = {
        id: 2,
        status: "active",
        title: "Nueva consulta",
        updated_on: "2026-06-18T12:00:00Z",
      };

      const result = mapApiToAiConversationContact(api);

      expect(result.id).toBe("2");
      expect(result.lastMessage).toBe("");
      expect(result.lastMessageAt).toBeTruthy();
    });
  });

  describe("mapApiToAiMessage", () => {
    it("should map consumer message", () => {
      const api = {
        id: 1,
        sender_role: "consumer",
        content: "Hola",
        created_on: "2026-06-18T12:00:00Z",
      };

      const result = mapApiToAiMessage(api);

      expect(result.id).toBe("1");
      expect(result.senderRole).toBe("consumer");
      expect(result.content).toBe("Hola");
      expect(result.sentAt).toBe("2026-06-18T12:00:00Z");
    });

    it("should map chatbot message", () => {
      const api = {
        id: 2,
        sender_role: "chatbot",
        content: "Buenos días",
        created_on: "2026-06-18T12:00:01Z",
      };

      const result = mapApiToAiMessage(api);

      expect(result.senderRole).toBe("chatbot");
    });

    it("should map message with attached images", () => {
      const api = {
        id: 3,
        sender_role: "consumer",
        content: "Aquí está la foto",
        created_on: "2026-06-18T12:00:02Z",
        images: [
          {
            id: "file-123",
            url: "https://bucket.com/file-123.jpg",
            original_name: "fuga.jpg",
          },
        ],
      };

      const result = mapApiToAiMessage(api);

      expect(result.images).toHaveLength(1);
      expect(result.images?.[0]).toEqual({
        id: "file-123",
        url: "https://bucket.com/file-123.jpg",
        originalName: "fuga.jpg",
      });
    });

    it("should map message without images to undefined images", () => {
      const api = {
        id: 4,
        sender_role: "consumer",
        content: "Sin fotos",
        created_on: "2026-06-18T12:00:03Z",
      };

      const result = mapApiToAiMessage(api);

      expect(result.images).toBeUndefined();
    });
  });

  describe("mapApiToAiConversationDetail", () => {
    it("should map full conversation detail", () => {
      const api = {
        id: 1,
        conversation_id: 1,
        status: "active",
        title: "Pérdida de agua",
        response_status: "answered",
        messages: [
          {
            id: 1,
            sender_role: "consumer",
            content: "Hay pérdida",
            created_on: "2026-06-18T12:00:00Z",
          },
          {
            id: 2,
            sender_role: "chatbot",
            content: "Revisá el sifón",
            created_on: "2026-06-18T12:00:01Z",
          },
        ],
        recommended_providers: [],
      };

      const result = mapApiToAiConversationDetail(api);

      expect(result.id).toBe(1);
      expect(result.title).toBe("Pérdida de agua");
      expect(result.status).toBe("active");
      expect(result.responseStatus).toBe("answered");
      expect(result.messages).toHaveLength(2);
      expect(result.messages[0].senderRole).toBe("consumer");
      expect(result.messages[1].senderRole).toBe("chatbot");
      expect(result.recommendedProviders).toEqual([]);
    });

    it("should map recommended_providers to domain format", () => {
      const api = {
        id: 1,
        conversation_id: 1,
        status: "active",
        title: "Pérdida de agua",
        response_status: "answered",
        messages: [],
        recommended_providers: [
          {
            id: 10,
            name: "Juan",
            surname: "Gómez",
            category_name: "Plomería",
            profile_photo_url: "url1",
          },
          {
            id: 11,
            name: "María",
            surname: "López",
            category_name: "Plomería",
          },
        ],
      };

      const result = mapApiToAiConversationDetail(api as any);

      expect(result.recommendedProviders).toHaveLength(2);
      expect(result.recommendedProviders[0].id).toBe(10);
      expect(result.recommendedProviders[0].name).toBe("Juan");
      expect(result.recommendedProviders[0].surname).toBe("Gómez");
      expect(result.recommendedProviders[0].categoryName).toBe("Plomería");
      expect(result.recommendedProviders[0].profilePhotoUrl).toBe("url1");
      expect(result.recommendedProviders[1].id).toBe(11);
      expect(result.recommendedProviders[1].categoryName).toBe("Plomería");
      expect(result.recommendedProviders[1].profilePhotoUrl).toBeUndefined();
    });

    it("should return empty array when no recommended providers", () => {
      const api = {
        id: 1,
        conversation_id: 1,
        status: "active",
        title: "Pérdida de agua",
        response_status: "answered",
        messages: [],
      };

      const result = mapApiToAiConversationDetail(api as any);

      expect(result.recommendedProviders).toEqual([]);
    });

    it("should map assessment field from root", () => {
      const api = {
        id: 1,
        status: "active",
        messages: [],
        assessment: {
          outcome: "professional_required",
          problem_category: {
            id: 2,
            name: "Gasista",
          },
        },
      };

      const result = mapApiToAiConversationDetail(api as any);

      expect(result.assessment).toEqual({
        outcome: "professional_required",
        problemCategory: {
          id: 2,
          name: "Gasista",
        },
      });
    });

    it("should map assessment field from chatbot nested object", () => {
      const api = {
        id: 1,
        status: "active",
        messages: [],
        chatbot: {
          title: "Title",
          response_status: "answered",
          assessment: {
            outcome: "self_service",
            problem_category: {
              id: 3,
              name: "Cerrajería",
            },
          },
        },
      };

      const result = mapApiToAiConversationDetail(api as any);

      expect(result.assessment).toEqual({
        outcome: "self_service",
        problemCategory: {
          id: 3,
          name: "Cerrajería",
            },
      });
    });

    it("should map undefined assessment when not present", () => {
      const api = {
        id: 1,
        status: "active",
        messages: [],
      };

      const result = mapApiToAiConversationDetail(api as any);

      expect(result.assessment).toBeUndefined();
    });
  });

  describe("mapApiToRecommendedProvider", () => {
    it("should map api provider to domain recommended provider", () => {
      const api = {
        id: 1,
        name: "Test",
        surname: "User",
        category_name: "Electricidad",
        profile_photo_url: "photo.jpg",
      };

      const result = mapApiToRecommendedProvider(api);

      expect(result.id).toBe(1);
      expect(result.name).toBe("Test");
      expect(result.surname).toBe("User");
      expect(result.categoryName).toBe("Electricidad");
      expect(result.profilePhotoUrl).toBe("photo.jpg");
    });

    it("keeps the reason the assistant gave for recommending the provider", () => {
      const result = mapApiToRecommendedProvider({
        id: 1,
        name: "Test",
        surname: "User",
        category_name: "Electricidad",
        recommendation_reason: "Hizo instalaciones parecidas con buenas reseñas.",
      });

      expect(result.recommendationReason).toBe("Hizo instalaciones parecidas con buenas reseñas.");
    });
  });
});
