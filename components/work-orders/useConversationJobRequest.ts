import { useEffect, useState } from "react";
import { getConversationJobRequestAction } from "@/app/job-requests/actions";
import type { JobRequestSummary } from "@/ports/messaging/job-request-repository";

interface LoadedJobRequest {
  conversationId: number;
  jobRequest: JobRequestSummary | null;
  failed: boolean;
}

export function useConversationJobRequest(conversationId?: number) {
  const [loaded, setLoaded] = useState<LoadedJobRequest | null>(null);

  useEffect(() => {
    if (!conversationId) return;
    let isCurrent = true;
    getConversationJobRequestAction(conversationId)
      .then((result) => {
        if (!isCurrent) return;
        setLoaded({ conversationId, jobRequest: result.ok ? result.jobRequest : null, failed: !result.ok });
      })
      .catch(() => {
        if (isCurrent) setLoaded({ conversationId, jobRequest: null, failed: true });
      });
    return () => {
      isCurrent = false;
    };
  }, [conversationId]);

  const current = conversationId && loaded?.conversationId === conversationId ? loaded : null;
  return {
    jobRequest: current?.jobRequest ?? null,
    isLoading: Boolean(conversationId) && !current,
    hasError: current?.failed ?? false,
  };
}
