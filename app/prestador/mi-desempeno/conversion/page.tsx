import { PerformancePage } from "@/components/provider/statistics/PerformancePage";
import { getAuthService } from "@/infrastructure/auth";
import { ConversionClient } from "@/components/provider/conversion/ConversionClient";
import { getProviderConversionAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ProviderConversionPage() {
  const session = await getAuthService().getSession();
  const result = await getProviderConversionAction();
  return (
    <PerformancePage session={session} active="conversion">
      <ConversionClient initialResult={result} />
    </PerformancePage>
  );
}
