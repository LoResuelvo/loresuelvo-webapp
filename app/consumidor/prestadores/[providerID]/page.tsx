import { notFound } from "next/navigation";
import { getProviderProfile } from "@/application/consumer/get-provider-profile";
import ProviderProfileView from "@/components/consumer/provider-profile/ProviderProfileView";
import { getAuthService } from "@/infrastructure/auth";
import { ApiClientError } from "@/infrastructure/api/base-client";
import { ApiProviderProfileRepository } from "@/infrastructure/repositories/consumer/api-provider-profile-repository";
import { parseProviderProfileOrigin, type ProviderProfileQuery } from "@/lib/provider-profile-origin";

interface PageProps {
  params: Promise<{ providerID: string }>;
  searchParams: Promise<ProviderProfileQuery>;
}

export default async function ProviderProfilePage({ params, searchParams }: PageProps) {
  const session = await getAuthService().getSession();
  const [{ providerID }, query] = await Promise.all([params, searchParams]);
  const origin = parseProviderProfileOrigin(query);
  const profileRepository = new ApiProviderProfileRepository();

  try {
    const provider = await getProviderProfile(profileRepository, Number(providerID));
    return (
      <ProviderProfileView
        provider={provider}
        session={session}
        origin={origin}
      />
    );
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      notFound();
    }
    throw error;
  }
}

