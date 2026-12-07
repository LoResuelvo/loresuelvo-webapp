import type { Provider as ProviderType, ProviderProfileWorkOrder } from "./types";
import { Rating } from "../shared/Rating";

function getDisplayName(provider: Pick<ProviderType, "name" | "surname">): string {
  const name = (provider.name || "").trim();
  const surname = (provider.surname || "").trim();
  return `${name} ${surname}`.trim();
}

function getInitials(provider: Pick<ProviderType, "name" | "surname">): string {
  const name = (provider.name || "").trim();
  const surname = (provider.surname || "").trim();

  const first = name.charAt(0).toUpperCase();
  const last = surname.charAt(0).toUpperCase();

  if (first && last) return `${first}${last}`;
  if (first) return first;
  if (last) return last;
  return "P";
}

function getRatingSummary(provider: Pick<ProviderType, "rating" | "reviews">): {
  rating: Rating | null;
  formattedRating: string;
  reviewsCount: number;
  hasReviews: boolean;
} {
  const count = typeof provider.reviews === "number" ? provider.reviews : 0;
  if (typeof provider.rating === "number" && provider.rating >= 1 && provider.rating <= 5) {
    const ratingVo = Rating.create(provider.rating);
    return {
      rating: ratingVo,
      formattedRating: Rating.format(ratingVo),
      reviewsCount: count,
      hasReviews: count > 0,
    };
  }

  return {
    rating: null,
    formattedRating: "0.0",
    reviewsCount: count,
    hasReviews: false,
  };
}

const STAR_LEVELS = [5, 4, 3, 2, 1] as const;

interface RatingDistribution {
  total: number;
  levels: { stars: number; count: number }[];
}

function getRatingDistribution(workOrders: readonly ProviderProfileWorkOrder[]): RatingDistribution {
  const ratings = workOrders.flatMap((workOrder) => (workOrder.review ? [Math.round(workOrder.review.rating)] : []));
  return {
    total: ratings.length,
    levels: STAR_LEVELS.map((stars) => ({ stars, count: ratings.filter((rating) => rating === stars).length })),
  };
}

const NEUTRAL_RATING = 3;
const REVIEWS_TO_TRUST_AVERAGE = 5;

function reputationScore(provider: Pick<ProviderType, "rating" | "reviews">): number {
  const reviews = provider.reviews ?? 0;
  const rating = reviews > 0 ? (provider.rating ?? 0) : 0;
  return (rating * reviews + NEUTRAL_RATING * REVIEWS_TO_TRUST_AVERAGE) / (reviews + REVIEWS_TO_TRUST_AVERAGE);
}

function compareByReputation(a: ProviderType, b: ProviderType): number {
  return (
    reputationScore(b) - reputationScore(a) ||
    (b.reviews ?? 0) - (a.reviews ?? 0) ||
    (b.jobs ?? 0) - (a.jobs ?? 0) ||
    Number(b.identityVerified) - Number(a.identityVerified) ||
    getDisplayName(a).localeCompare(getDisplayName(b), "es")
  );
}

function sortByReputation(providers: readonly ProviderType[]): ProviderType[] {
  return [...providers].sort(compareByReputation);
}

export const ProviderModule = {
  getDisplayName,
  getInitials,
  getRatingSummary,
  getRatingDistribution,
  sortByReputation,
};

export const Provider = ProviderModule;
