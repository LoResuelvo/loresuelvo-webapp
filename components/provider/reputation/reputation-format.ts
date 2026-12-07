import { t } from "@/infrastructure/i18n/translations";

export function reputationRating(rating: number | null): string {
  if (rating === null) return t.providerReputation.unavailable;
  return new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(rating);
}

/** Whole-number coverage for the summary (88,89 → "89 %"). */
export function reputationCoverage(percentage: number | null): string {
  if (percentage === null) return t.providerReputation.unavailable;
  return `${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(Math.round(percentage))} %`;
}

