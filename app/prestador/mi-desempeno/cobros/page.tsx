import { PerformancePage } from "@/components/provider/statistics/PerformancePage";
import { getAuthService } from "@/infrastructure/auth";
import { CollectionClient } from "@/components/provider/collections/CollectionClient";
import { getProviderCollectionTransactionsAction } from "./transaction-actions";
import { getProviderCollectionsAction } from "./actions";
import { loadPerformanceJobs } from "../performance-jobs";

export const dynamic = "force-dynamic";

export default async function ProviderCollectionPage() {
  const session = await getAuthService().getSession();
  const [result, jobs] = await Promise.all([getProviderCollectionsAction({ granularity: "week" }), loadPerformanceJobs()]);
  const detail = result.success ? await getProviderCollectionTransactionsAction({ from: result.data.period.from, to: result.data.period.to }) : undefined;
  return (
    <PerformancePage session={session} active="collections" jobs={jobs}>
      <CollectionClient initialResult={result} initialDetail={detail} />
    </PerformancePage>
  );
}
