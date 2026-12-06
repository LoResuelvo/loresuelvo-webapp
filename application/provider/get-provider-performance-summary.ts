import type { ProviderPerformanceSummary } from "@/domain/provider/performance-summary";
import type { ProviderActivityRepository } from "@/ports/provider/provider-activity-repository";
import type { ProviderCollectionRepository } from "@/ports/provider/provider-collection-repository";
import type { ProviderReputationRepository } from "@/ports/provider/provider-reputation-repository";
import { getProviderActivity } from "./get-provider-activity";
import { getProviderCollections } from "./get-provider-collections";
import { getProviderReputation } from "./get-provider-reputation";

export interface PerformanceSummaryRepositories {
  readonly activity: ProviderActivityRepository;
  readonly collections: ProviderCollectionRepository;
  readonly reputation: ProviderReputationRepository;
}

function valueOrNull<T, R>(result: PromiseSettledResult<T>, pick: (value: T) => R | null): R | null {
  return result.status === "fulfilled" ? pick(result.value) : null;
}

export async function getProviderPerformanceSummary(
  repositories: PerformanceSummaryRepositories
): Promise<ProviderPerformanceSummary> {
  const [activity, collections, reputation] = await Promise.allSettled([
    getProviderActivity(repositories.activity),
    getProviderCollections(repositories.collections),
    getProviderReputation(repositories.reputation, { limit: 1 }),
  ]);

  return {
    collectedCents: valueOrNull(collections, (value) => value.results.totalCents),
    paidJobs: valueOrNull(activity, (value) => value.results.fullyPaidWorkOrders),
    rating: valueOrNull(reputation, (value) =>
      value.averageRating === null ? null : { average: value.averageRating, reviewCount: value.reviewCount }
    ),
  };
}
