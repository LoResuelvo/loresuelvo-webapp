"use server";

import { getConversationJobRequest } from "@/application/messaging/get-conversation-job-request";
import { ApiClientError } from "@/infrastructure/api/base-client";
import { ApiJobRequestRepository } from "@/infrastructure/repositories/messaging/api-job-request-repository";
import type { JobRequestSummary } from "@/ports/messaging/job-request-repository";

export type GetConversationJobRequestResult =
  | { ok: true; jobRequest: JobRequestSummary | null }
  | { ok: false; status: number | null };

export async function getConversationJobRequestAction(
  conversationId: number,
): Promise<GetConversationJobRequestResult> {
  try {
    const jobRequest = await getConversationJobRequest(new ApiJobRequestRepository(), conversationId);
    return { ok: true, jobRequest };
  } catch (error: unknown) {
    return { ok: false, status: error instanceof ApiClientError ? error.status : null };
  }
}
