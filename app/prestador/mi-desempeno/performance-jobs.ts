import { getPerformanceJobs } from "@/application/provider/get-performance-jobs";
import { ApiServiceProposalRepository } from "@/infrastructure/repositories/messaging/api-service-proposal-repository";
import { ApiWorkOrderRepository } from "@/infrastructure/repositories/work-orders/api-work-order-repository";

export function loadPerformanceJobs() {
  return getPerformanceJobs(new ApiServiceProposalRepository(), new ApiWorkOrderRepository());
}
