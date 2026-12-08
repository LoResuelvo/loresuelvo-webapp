import { PerformanceLoading } from "@/components/provider/statistics/PerformanceLoading";
import { getAuthService } from "@/infrastructure/auth";
import { t } from "@/infrastructure/i18n/translations";

export default async function ProviderCollectionLoading() {
  const session = await getAuthService().getSession();
  return <PerformanceLoading session={session && { user: session.user }} active="collections" message={t.providerCollections.loading} />;
}
