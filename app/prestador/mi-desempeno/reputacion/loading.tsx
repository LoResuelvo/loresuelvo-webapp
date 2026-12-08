import { PerformanceLoading } from "@/components/provider/statistics/PerformanceLoading";
import { getAuthService } from "@/infrastructure/auth";
import { t } from "@/infrastructure/i18n/translations";

export default async function ProviderReputationLoading() {
  const session = await getAuthService().getSession();
  return <PerformanceLoading session={session && { user: session.user }} active="reputation" message={t.providerReputation.loading} />;
}
