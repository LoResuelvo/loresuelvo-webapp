export interface ProviderRatingSummary {
  readonly average: number;
  readonly reviewCount: number;
}

export interface ProviderPerformanceSummary {
  readonly collectedCents: number | null;
  readonly paidJobs: number | null;
  readonly rating: ProviderRatingSummary | null;
}

export function hasPerformanceFigures(summary: ProviderPerformanceSummary): boolean {
  return summary.collectedCents !== null || summary.paidJobs !== null || summary.rating !== null;
}
