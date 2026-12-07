import { PerformancePage } from "@/components/provider/statistics/PerformancePage";
import { getAuthService } from "@/infrastructure/auth";
import { ReputationClient } from "@/components/provider/reputation/ReputationClient";
import { getProviderReputationAction } from "./actions";
import { loadPerformanceJobs } from "../performance-jobs";

export const dynamic = "force-dynamic";

export default async function ProviderReputationPage() {
  const session = await getAuthService().getSession();
  const [result, jobs] = await Promise.all([getProviderReputationAction(), loadPerformanceJobs()]);
  return (
    <PerformancePage session={session} active="reputation" jobs={jobs}>
      <ReputationClient initialResult={result} />
    </PerformancePage>
  );
}
