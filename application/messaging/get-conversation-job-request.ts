import type { JobRequestRepository, JobRequestSummary } from "@/ports/messaging/job-request-repository";

export async function getConversationJobRequest(
  repository: JobRequestRepository,
  conversationId: number,
): Promise<JobRequestSummary | null> {
  return repository.findByConversation(conversationId);
}
