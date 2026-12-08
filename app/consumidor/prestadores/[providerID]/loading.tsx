import ProviderProfileSkeleton from "@/components/consumer/provider-profile/ProviderProfileSkeleton";
import { getAuthService } from "@/infrastructure/auth";

export default async function Loading() {
  const session = await getAuthService().getSession();
  return <ProviderProfileSkeleton session={session && { user: session.user }} />;
}
