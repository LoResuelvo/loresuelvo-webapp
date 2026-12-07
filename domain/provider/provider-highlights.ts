import type { ProviderProfile } from "./types";

export interface ProviderHighlights {
  readonly rating: number | null;
  readonly reviews: number;
  readonly identityVerified: boolean;
  readonly zones: readonly string[];
}

export function providerHighlights(profile: ProviderProfile): ProviderHighlights {
  return {
    rating: profile.reviews > 0 ? profile.rating : null,
    reviews: profile.reviews,
    identityVerified: profile.identityVerified,
    zones: (profile.coverageZones ?? []).map((zone) => zone.name),
  };
}
