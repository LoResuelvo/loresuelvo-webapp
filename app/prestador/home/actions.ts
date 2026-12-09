"use server";

import { ApiJobRequestRepository } from "@/infrastructure/repositories/messaging/api-job-request-repository";
import { acceptWorkRequest } from "@/application/provider/accept-work-request";
import { rejectWorkRequest } from "@/application/provider/reject-work-request";
import { getProviderDashboard } from "@/application/provider/get-provider-dashboard";
import { ApiProviderHomeRepository } from "@/infrastructure/repositories/provider/api-provider-home-repository";
import { getAuthService } from "@/infrastructure/auth";
import type { ProviderWorkRequest } from "@/domain/provider/types";

export async function acceptJobRequest(requestId: string): Promise<void> {
  const repository = new ApiJobRequestRepository();
  return acceptWorkRequest(repository, parseInt(requestId, 10));
}

export async function rejectJobRequest(requestId: string): Promise<void> {
  return rejectWorkRequest(parseInt(requestId, 10));
}

export async function listWorkRequestsAction(): Promise<ProviderWorkRequest[]> {
  const session = await getAuthService().getSession();
  const dashboard = await getProviderDashboard(session?.user.id ?? "", new ApiProviderHomeRepository());
  return dashboard.workRequests;
}
