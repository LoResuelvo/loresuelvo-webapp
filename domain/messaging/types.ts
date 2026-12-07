import type { BookingTerms } from "@/domain/payment/types";

export interface MessageImage {
  id: string;
  url: string;
  originalName: string;
}

export interface MessageAudio {
  id: string;
  url: string;
  originalName: string;
  durationSeconds: number;
  mimeType?: string;
  sizeBytes?: number;
}

export interface MessageVideo {
  id: string;
  url: string;
  originalName: string;
  durationSeconds: number;
  thumbnailUrl?: string;
  mimeType?: string;
  sizeBytes?: number;
  width?: number;
  height?: number;
  codec?: string;
  audioCodec?: string | null;
}

export interface ServiceAddress {
  street: string;
  streetNumber: string;
  floor?: string;
  unit?: string;
}

export interface Message {
  id: string;
  content?: string;
  images?: MessageImage[];
  audio?: MessageAudio;
  video?: MessageVideo;
  senderId?: string;
  sentAt: string;
  createdOn?: string;
}

export interface JobRequestInfo {
  title: string;
  description: string;
  serviceAddress?: ServiceAddress;
  createdOn?: string;
  providerName?: string;
  providerSurname?: string;
  providerProfilePhotoUrl?: string;
  images?: MessageImage[];
}

export interface ConversationContact {
  id: string;
  providerId: string;
  providerName: string;
  providerSurname: string;
  lastMessage: string;
  lastMessageAt: string;
  pending: boolean;
  messages?: Message[];
  profilePhotoUrl?: string;
}

export interface ConsumerConversationContact {
  id: string;
  providerId: string;
  providerName: string;
  providerSurname: string;
  lastMessage: string;
  lastMessageAt: string;
  pending: boolean;
  messages?: Message[];
  profilePhotoUrl?: string;
}

export interface ProviderConversationContact {
  id: string;
  consumerId: string;
  consumerName: string;
  consumerSurname: string;
  lastMessage: string;
  lastMessageAt: string;
  pending: boolean;
  messages?: Message[];
  profilePhotoUrl?: string;
}

export interface ConversationDetailInfo {
  id: number;
  status: string;
  counterpart: {
    id: number;
    role: string;
    name: string;
    surname: string;
    categoryName: string;
    profilePhotoUrl?: string;
  };
  messages: Message[];
  updatedOn: string;
}

export interface AiConversationContact {
  id: string;
  title: string;
  lastMessage: string;
  lastMessageAt: string;
}

export interface RecommendedProvider {
  id: number;
  name: string;
  surname: string;
  categoryName: string;
  profilePhotoUrl?: string;
  recommendationReason?: string;
}

export interface AiConversationDetail {
  id: number;
  status: string;
  title: string;
  responseStatus: string;
  diagnosisCompleted: boolean;
  assessment?: ProblemAssessment;
  recommendedCategory?: {
    id: number;
    name: string;
  };
  messages: AiMessage[];
  recommendedProviders: RecommendedProvider[];
  updatedOn: string;
}

export type AssessmentOutcome = "collecting_information" | "self_service" | "professional_required";

export interface ProblemAssessment {
  outcome: AssessmentOutcome;
  problemCategory?: {
    id: number;
    name: string;
  };
}

export interface AiJobRequestResult {
  id: number;
  conversationId: number;
  title: string;
  description: string;
}

export interface AiMessage {
  id: string;
  senderRole: "consumer" | "chatbot";
  content: string;
  sentAt: string;
  images?: MessageImage[];
}

export interface ServiceProposal {
  id: number;
  conversationId: number;
  consumerId: number;
  providerId: number;
  amountCents: number;
  scheduledOn: string;
  description: string;
  estimatedDurationMinutes: number;
  status: "pending" | "accepted" | "rejected";
  bookingTerms?: BookingTerms;
}

export interface CreateServiceProposalInput {
  consumerId: number;
  amount: string;       // "15000.50" — string decimal, la API lo convierte a cents
  scheduledOn: string;  // ISO 8601 datetime
  description: string;
  estimatedDurationMinutes: number;
}

export interface ServiceProposalCounterpart {
  id: number;
  role: "consumer" | "provider";
  name: string;
  surname: string;
  categoryName?: string;
  profilePhotoUrl?: string;
}

export interface ServiceProposalSummary {
  id: number;
  conversationId: number;
  amountCents: number;
  scheduledOn: string;
  description: string;
  estimatedDurationMinutes: number;
  status: "pending" | "accepted" | "rejected";
  createdOn: string;
  counterpart: ServiceProposalCounterpart;
  bookingTerms?: BookingTerms;
}
