import { describe, expect, it, vi } from "vitest";
import { getProviderPerformanceSummary, type PerformanceSummaryRepositories } from "./get-provider-performance-summary";
import type { ProviderActivity } from "@/domain/provider/activity";
import type { ProviderCollections } from "@/domain/provider/collections";
import type { ProviderReputation } from "@/domain/provider/reputation";

function repositories(overrides: {
  activity?: Promise<unknown>;
  collections?: Promise<unknown>;
  reputation?: Promise<unknown>;
}): PerformanceSummaryRepositories {
  return {
    activity: {
      getActivity: vi.fn(() => overrides.activity ?? Promise.resolve({ results: { fullyPaidWorkOrders: 2 } } as ProviderActivity)),
    },
    collections: {
      getCollections: vi.fn(() => overrides.collections ?? Promise.resolve({
          results: { totalCents: 27440000 },
        } as ProviderCollections)),
      getTransactions: vi.fn(),
    },
    reputation: {
      getReputation: vi.fn(() => overrides.reputation ?? Promise.resolve({ averageRating: 4, reviewCount: 4 } as ProviderReputation)),
    },
  } as unknown as PerformanceSummaryRepositories;
}

describe("getProviderPerformanceSummary", () => {
  it("brings together what the provider collected, got paid for and how they are rated", async () => {
    await expect(getProviderPerformanceSummary(repositories({}))).resolves.toEqual({
      collectedCents: 27440000,
      paidJobs: 2,
      rating: { average: 4, reviewCount: 4 },
    });
  });

  it("leaves out each figure that could not be loaded", async () => {
    const summary = await getProviderPerformanceSummary(
      repositories({ collections: Promise.reject(new Error("unavailable")), activity: Promise.reject(new Error("unavailable")) })
    );

    expect(summary).toEqual({
      collectedCents: null,
      paidJobs: null,
      rating: { average: 4, reviewCount: 4 },
    });
  });

  it("has no rating while there are no reviews", async () => {
    const summary = await getProviderPerformanceSummary(
      repositories({ reputation: Promise.resolve({ averageRating: null, reviewCount: 0 }) })
    );

    expect(summary.rating).toBeNull();
  });
});
