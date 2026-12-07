import { describe, expect, it } from "vitest";
import { providerHighlights } from "./provider-highlights";
import type { ProviderProfile } from "./types";

const profile = (overrides: Partial<ProviderProfile> = {}): ProviderProfile => ({
  id: 7,
  name: "Juan",
  surname: "Gómez",
  categoryName: "Plomería",
  identityVerified: true,
  rating: 4.6,
  reviews: 12,
  coverageZones: [{ id: 1, name: "Palermo" }, { id: 2, name: "Belgrano" }],
  workOrders: [],
  ...overrides,
});

describe("providerHighlights", () => {
  it("keeps what a client compares between providers", () => {
    expect(providerHighlights(profile())).toEqual({
      rating: 4.6,
      reviews: 12,
      identityVerified: true,
      zones: ["Palermo", "Belgrano"],
    });
  });

  it("has no rating while the provider has no reviews", () => {
    expect(providerHighlights(profile({ rating: 0, reviews: 0 })).rating).toBeNull();
  });

  it("has no zones when the profile does not list any", () => {
    expect(providerHighlights(profile({ coverageZones: undefined })).zones).toEqual([]);
  });
});
