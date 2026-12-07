import { describe, expect, it, vi } from "vitest";
import { getProvidersHighlights } from "./get-providers-highlights";
import type { ProviderProfileRepository } from "@/ports/consumer/provider-profile-repository";
import type { ProviderProfile } from "@/domain/provider/types";

const profile = (id: number): ProviderProfile => ({
  id,
  name: "Ana",
  surname: "Pérez",
  categoryName: "Plomería",
  identityVerified: false,
  rating: 4,
  reviews: 3,
  coverageZones: [{ id: 1, name: "Caballito" }],
  workOrders: [],
});

describe("getProvidersHighlights", () => {
  it("summarizes each provider it could load and skips the rest", async () => {
    const repository: ProviderProfileRepository = {
      getById: vi.fn((id: number) => (id === 2 ? Promise.reject(new Error("down")) : Promise.resolve(profile(id)))),
    };

    const highlights = await getProvidersHighlights(repository, [1, 2]);

    expect(Object.keys(highlights)).toEqual(["1"]);
    expect(highlights[1]).toMatchObject({ rating: 4, reviews: 3, zones: ["Caballito"] });
  });
});
