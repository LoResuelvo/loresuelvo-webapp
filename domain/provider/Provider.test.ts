import { describe, expect, it } from "vitest";
import { ProviderModule } from "./Provider";
import type { Provider } from "./types";

describe("Provider Domain Module", () => {
  const sampleProvider: Provider = {
    id: 1,
    name: "Carlos",
    surname: "Gómez",
    identityVerified: false,
    categoryName: "Electricista",
    rating: 4.8,
    reviews: 12,
    jobs: 30,
  };

  describe("getDisplayName", () => {
    it("returns full name formatted with trim", () => {
      expect(ProviderModule.getDisplayName(sampleProvider)).toBe("Carlos Gómez");
      expect(ProviderModule.getDisplayName({ name: " María ", surname: " López " })).toBe("María López");
    });
  });

  describe("getInitials", () => {
    it("returns uppercase initials from name and surname", () => {
      expect(ProviderModule.getInitials(sampleProvider)).toBe("CG");
      expect(ProviderModule.getInitials({ name: "ana", surname: "perez" })).toBe("AP");
    });

    it("handles single name or fallback", () => {
      expect(ProviderModule.getInitials({ name: "Carlos", surname: "" })).toBe("C");
      expect(ProviderModule.getInitials({ name: "", surname: "" })).toBe("P");
    });
  });

  describe("getRatingSummary", () => {
    it("returns formatted rating and review counts", () => {
      const summary = ProviderModule.getRatingSummary(sampleProvider);
      expect(summary.hasReviews).toBe(true);
      expect(summary.formattedRating).toBe("4.8");
      expect(summary.reviewsCount).toBe(12);
    });

    it("handles provider with no rating or reviews", () => {
      const unrated: Provider = {
        id: 2,
        name: "Lucía",
        surname: "Vázquez",
        identityVerified: false,
        categoryName: "Plomera",
      };
      const summary = ProviderModule.getRatingSummary(unrated);
      expect(summary.hasReviews).toBe(false);
      expect(summary.formattedRating).toBe("0.0");
      expect(summary.reviewsCount).toBe(0);
    });
  });

  describe("sortByReputation", () => {
    const provider = (overrides: Partial<Provider>): Provider => ({
      id: 1,
      name: "Ana",
      surname: "Gómez",
      identityVerified: false,
      categoryName: "Plomería",
      ...overrides,
    });
    const names = (providers: Provider[]) => providers.map((p) => p.name);

    it("ranks a well rated provider with many reviews above one with a single perfect review", () => {
      const sorted = ProviderModule.sortByReputation([
        provider({ name: "Única", rating: 5, reviews: 1 }),
        provider({ name: "Constante", rating: 4.6, reviews: 20 }),
      ]);

      expect(names(sorted)).toEqual(["Constante", "Única"]);
    });

    it("ranks reviewed providers with a good average above new providers", () => {
      const sorted = ProviderModule.sortByReputation([
        provider({ name: "Nuevo" }),
        provider({ name: "Reseñado", rating: 4, reviews: 2 }),
      ]);

      expect(names(sorted)).toEqual(["Reseñado", "Nuevo"]);
    });

    it("ranks new providers above providers with a poor average", () => {
      const sorted = ProviderModule.sortByReputation([
        provider({ name: "Malo", rating: 1.5, reviews: 4 }),
        provider({ name: "Nuevo" }),
      ]);

      expect(names(sorted)).toEqual(["Nuevo", "Malo"]);
    });

    it("breaks ties by completed jobs, then verified identity, then name", () => {
      const sorted = ProviderModule.sortByReputation([
        provider({ name: "Zoe" }),
        provider({ name: "Bruno", identityVerified: true }),
        provider({ name: "Ana" }),
        provider({ name: "Carla", jobs: 3 }),
      ]);

      expect(names(sorted)).toEqual(["Carla", "Bruno", "Ana", "Zoe"]);
    });

    it("does not mutate the given list", () => {
      const original = [provider({ name: "B" }), provider({ name: "A" })];

      ProviderModule.sortByReputation(original);

      expect(names(original)).toEqual(["B", "A"]);
    });
  });

  describe("getRatingDistribution", () => {
    const workOrder = (id: number, rating?: number) => ({
      id,
      scheduledOn: { isoString: "2026-08-20T10:00:00Z" },
      description: "Trabajo",
      completionReport: { description: "Listo", reportedOn: { isoString: "2026-08-20T12:00:00Z" } },
      review: rating === undefined ? undefined : { rating, description: "Reseña" },
    });

    it("counts published reviews per star level from five to one", () => {
      const distribution = ProviderModule.getRatingDistribution([
        workOrder(1, 5),
        workOrder(2, 5),
        workOrder(3, 4),
        workOrder(4, 1),
        workOrder(5),
      ]);

      expect(distribution).toEqual({
        total: 4,
        levels: [
          { stars: 5, count: 2 },
          { stars: 4, count: 1 },
          { stars: 3, count: 0 },
          { stars: 2, count: 0 },
          { stars: 1, count: 1 },
        ],
      });
    });

    it("reports no reviews when no work has a published review", () => {
      expect(ProviderModule.getRatingDistribution([workOrder(1)]).total).toBe(0);
    });
  });
});
