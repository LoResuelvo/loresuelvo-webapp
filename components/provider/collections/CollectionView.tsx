import type { ProviderCollections } from "@/domain/provider/collections";
import { StatisticsPeriodLine } from "../statistics/StatisticsPeriodLine";
import { CollectionResults } from "./CollectionResults";
import { CollectionEvolution } from "./CollectionEvolution";
import { CollectionComparison } from "./CollectionComparison";
import { CollectionPending } from "./CollectionPending";

export function CollectionView({ collections }: { collections: ProviderCollections }) {
  return <div className="min-w-0 space-y-8">
    <StatisticsPeriodLine from={collections.period.from} to={collections.period.to} updatedAt={collections.calculatedAt} periodTestId="collection-period" />
    <CollectionResults results={collections.results} />
    <CollectionEvolution intervals={collections.evolution} />
    {collections.comparison && <CollectionComparison comparison={collections.comparison} />}
    <CollectionPending pending={collections.currentPending} />
  </div>;
}
