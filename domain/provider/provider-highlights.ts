import type { ProviderProfile, Provider as ProviderType } from "./types";
import { Provider } from "./Provider";

export interface ProviderHighlights {
  readonly rating: number | null;
  readonly reviews: number;
  readonly identityVerified: boolean;
  readonly completedJobs: number;
}

type RankableProvider = Pick<ProviderType, "id" | "name" | "surname" | "categoryName">;

export function providerHighlights(profile: ProviderProfile): ProviderHighlights {
  return {
    rating: profile.reviews > 0 ? profile.rating : null,
    reviews: profile.reviews,
    identityVerified: profile.identityVerified,
    completedJobs: profile.workOrders.length,
  };
}

export function rankByReputation<T extends RankableProvider>(
  providers: readonly T[],
  highlights: Readonly<Record<number, ProviderHighlights>>,
): T[] {
  const ranked = Provider.sortByReputation(
    providers.map((provider) => {
      const highlight = highlights[provider.id];
      return {
        ...provider,
        identityVerified: highlight?.identityVerified ?? false,
        rating: highlight?.rating ?? undefined,
        reviews: highlight?.reviews ?? 0,
        jobs: highlight?.completedJobs ?? 0,
      };
    }),
  );
  return ranked.flatMap((rankedProvider) => providers.filter((provider) => provider.id === rankedProvider.id));
}

export function isRankedByAssistant(providers: readonly { recommendationReason?: string }[]): boolean {
  return providers.some((provider) => Boolean(provider.recommendationReason?.trim()));
}
