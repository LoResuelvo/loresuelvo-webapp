import { describe, expect, it } from "vitest";
import { providerHighlights, rankByReputation, type ProviderHighlights } from "./provider-highlights";
import type { ProviderProfile, ProviderProfileWorkOrder } from "./types";

const profile = (overrides: Partial<ProviderProfile> = {}): ProviderProfile => ({
  id: 7,
  name: "Juan",
  surname: "Gómez",
  categoryName: "Plomería",
  identityVerified: true,
  rating: 4.6,
  reviews: 12,
  workOrders: [{ id: 1 } as ProviderProfileWorkOrder, { id: 2 } as ProviderProfileWorkOrder],
  ...overrides,
});

const highlight = (overrides: Partial<ProviderHighlights> = {}): ProviderHighlights => ({
  rating: null,
  reviews: 0,
  identityVerified: false,
  completedJobs: 0,
  ...overrides,
});

const recommended = (id: number, name: string) => ({ id, name, surname: "Pérez", categoryName: "Plomería" });

describe("providerHighlights", () => {
  it("keeps what a client compares between providers", () => {
    expect(providerHighlights(profile())).toEqual({
      rating: 4.6,
      reviews: 12,
      identityVerified: true,
      completedJobs: 2,
    });
  });

  it("has no rating while the provider has no reviews", () => {
    expect(providerHighlights(profile({ rating: 0, reviews: 0 })).rating).toBeNull();
  });
});

describe("rankByReputation", () => {
  it("puts the providers with the best reputation first", () => {
    const providers = [recommended(1, "Ana"), recommended(2, "Beto"), recommended(3, "Carla")];

    const ranked = rankByReputation(providers, {
      1: highlight(),
      2: highlight({ rating: 4.9, reviews: 20 }),
      3: highlight({ rating: 4.2, reviews: 8 }),
    });

    expect(ranked.map((provider) => provider.id)).toEqual([2, 3, 1]);
  });

  it("keeps providers without loaded highlights at the end", () => {
    const providers = [recommended(1, "Ana"), recommended(2, "Beto")];

    const ranked = rankByReputation(providers, { 2: highlight({ rating: 4.5, reviews: 6 }) });

    expect(ranked).toEqual([providers[1], providers[0]]);
  });
});
