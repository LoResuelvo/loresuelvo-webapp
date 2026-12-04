import { api } from "@/infrastructure/api/base-client";
import { ProviderHomeDashboard, ProviderWorkRequest } from "@/domain/provider/types";
import { ProviderHomeRepository } from "@/ports/provider/provider-home-repository";

import type { ApiJobRequestSummary, ApiServiceAddress } from "@/infrastructure/api/types";
import { formatRelativeDateTime } from "@/lib/date/date-utils";

type ApiWorkRequest = ApiJobRequestSummary;

function formatStreetAddress(address?: ApiServiceAddress | null): string {
  if (!address) return "";
  return [address.street, address.street_number].filter(Boolean).join(" ").trim();
}

function transformApiWorkRequest(apiRequest: ApiWorkRequest): ProviderWorkRequest {
  return {
    id: String(apiRequest.id),
    conversationId: String(apiRequest.conversation_id),
    clientName: `${apiRequest.requester.name} ${apiRequest.requester.surname}`,
    problemTitle: apiRequest.title,
    category: "",
    description: apiRequest.description,
    location: formatStreetAddress(apiRequest.service_address),
    publishedAtLabel: formatRelativeDateTime(apiRequest.created_on),
    unreadMessagesCount: 0,
    images: apiRequest.images
      ? apiRequest.images.map((img) => ({
          id: img.id,
          url: img.url,
          originalName: img.original_name,
        }))
      : [],
  };
}

export async function acceptWorkRequest(workRequestId: string): Promise<void> {
  await api.post(`/job-requests/${workRequestId}/accept`, {});
}

export class ApiProviderHomeRepository implements ProviderHomeRepository {
  async getDashboard(_providerId: string): Promise<ProviderHomeDashboard> {
    const response = await api.get<ApiWorkRequest[]>("/job-requests");

    const workRequests = Array.isArray(response) 
      ? response.map(transformApiWorkRequest)
      : [];

    return {
      workRequests,
      scheduledJobs: [],
      metrics: {
        incomeLabel: "$0",
        jobsCompletedCount: 0,
        ratingLabel: "0.0",
      },
    };
  }
}
