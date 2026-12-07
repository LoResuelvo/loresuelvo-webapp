import { PerformancePage } from "@/components/provider/statistics/PerformancePage";
import { getAuthService } from "@/infrastructure/auth";
import { ConversionClient } from "@/components/provider/conversion/ConversionClient";
import { getAwaitingProposals } from "@/application/provider/get-awaiting-proposals";
import { ApiServiceProposalRepository } from "@/infrastructure/repositories/messaging/api-service-proposal-repository";
import { getProviderConversionAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ProviderConversionPage() {
  const session = await getAuthService().getSession();
  const [result, awaitingProposals] = await Promise.all([
    getProviderConversionAction(),
    getAwaitingProposals(new ApiServiceProposalRepository()),
  ]);
  return (
    <PerformancePage session={session} active="conversion">
      <ConversionClient initialResult={result} awaitingProposals={awaitingProposals} />
    </PerformancePage>
  );
}
