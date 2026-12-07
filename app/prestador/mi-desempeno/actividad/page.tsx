import { PerformancePage } from "@/components/provider/statistics/PerformancePage";
import { getAuthService } from "@/infrastructure/auth";
import { ActivityClient } from "@/components/provider/activity/ActivityClient";
import { getProviderActivityAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ProviderActivityPage() {
  const session = await getAuthService().getSession();
  const result = await getProviderActivityAction({ granularity: "week" });
  return (
    <PerformancePage session={session} active="activity">
      <ActivityClient initialResult={result} />
    </PerformancePage>
  );
}
