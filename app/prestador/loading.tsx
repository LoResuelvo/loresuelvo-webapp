import ProviderPageLoading from "@/components/provider/home/layout/ProviderPageLoading";
import { getAuthService } from "@/infrastructure/auth";

export default async function ProviderLoading() {
  const session = await getAuthService().getSession();
  return <ProviderPageLoading session={session && { user: session.user }} />;
}
