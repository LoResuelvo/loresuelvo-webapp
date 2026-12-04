import { PerformancePage } from "@/components/provider/statistics/PerformancePage";
import { ReputationLoading } from "@/components/provider/reputation/ReputationClient";

export default function ProviderReputationLoading() {
  return (
    <PerformancePage session={null} active="reputation">
      <ReputationLoading />
    </PerformancePage>
  );
}
