import type { StatisticsPeriod } from "./statistics-period";
import { withShortEdgeWeeksMerged } from "./statistics-intervals";

export interface CollectionAmounts {
  readonly bookingDepositCents: number;
  readonly serviceBalanceCents: number;
  readonly totalCents: number;
}
export interface ProviderCollections {
  readonly period: StatisticsPeriod;
  readonly calculatedAt: string;
  readonly currency: "ARS";
  readonly results: CollectionAmounts;
  readonly evolution: readonly (CollectionAmounts & { readonly from: string; readonly to: string })[];
  readonly comparison?: CollectionComparison;
  readonly currentPending: {
    readonly scheduled: { readonly orders: number; readonly amountCents: number };
    readonly awaitingPayment: { readonly orders: number; readonly amountCents: number };
  };
}

export interface CollectionComparison {
  readonly period: StatisticsPeriod;
  readonly results: CollectionAmounts;
  readonly changes: { readonly [K in keyof CollectionAmounts]: { readonly absolute: number; readonly percentage: number | null } };
}

export type CollectionInterval = ProviderCollections["evolution"][number];

function combineCollectionIntervals(earlier: CollectionInterval, later: CollectionInterval): CollectionInterval {
  return {
    from: earlier.from,
    to: later.to,
    bookingDepositCents: earlier.bookingDepositCents + later.bookingDepositCents,
    serviceBalanceCents: earlier.serviceBalanceCents + later.serviceBalanceCents,
    totalCents: earlier.totalCents + later.totalCents,
  };
}

export function collectionEvolution(collections: Pick<ProviderCollections, "evolution" | "period">): readonly CollectionInterval[] {
  return withShortEdgeWeeksMerged(collections.evolution, collections.period.granularity, combineCollectionIntervals);
}
