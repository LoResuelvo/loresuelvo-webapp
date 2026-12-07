import { getAuthService } from "@/infrastructure/auth";
import ConsumerHome from "@/components/consumer/home/ConsumerHome";
import { getConsumerHome } from "@/application/consumer/get-consumer-home";
import { ApiCategoryRepository } from "@/infrastructure/repositories/consumer/api-category-repository";
import { ApiProviderRepository } from "@/infrastructure/repositories/consumer/api-provider-repository";
import { countAvailableProviders } from "@/application/consumer/count-available-providers";
import { getServiceProposalsAction } from "@/app/consumidor/mensajes/actions";
import type { AiConversationContact, ServiceProposalSummary } from "@/domain/messaging/types";
import { getAiConversationsAction } from "@/app/consumidor/mensajes-ia/actions";
import { getCurrentUserAction } from "@/app/api/me/actions";
import { logger } from "@/infrastructure/logging/logger";

export default async function ConsumerHomePage() {
  let session = await getAuthService().getSession();

  try {
    const currentUser = await getCurrentUserAction();
    if (session?.user && currentUser) {
      session = {
        ...session,
        user: {
          ...session.user,
          firstName: currentUser.firstName || session.user.firstName,
          lastName: currentUser.lastName || session.user.lastName,
          profilePhotoUrl: currentUser.profilePhoto?.url ?? session.user.profilePhotoUrl,
          role: currentUser.role || session.user.role,
        },
      };
    }
  } catch {
    // Graceful degradation: fallback to Auth0 session if /me fails
  }

  const categoryRepo = new ApiCategoryRepository();
  const [categories, consultationsResult] = await Promise.all([
    getConsumerHome(categoryRepo),
    getAiConversationsAction(),
  ]);
  const recentConsultations: AiConversationContact[] = consultationsResult.success ? consultationsResult.data : [];
  const availableProviders = await countAvailableProviders(new ApiProviderRepository(), categories);
  
  let pendingProposals: ServiceProposalSummary[] = [];
  let acceptedProposals: ServiceProposalSummary[] = [];
  let initialProposalsError = false;
  
  try {
    const allProposals = await getServiceProposalsAction();
    pendingProposals = allProposals.filter(p => p.status === "pending");
    acceptedProposals = allProposals.filter(p => p.status === "accepted");
  } catch (error) {
    initialProposalsError = true;
    logger.debug("Failed to fetch service proposals:", { error });
  }

  return (
    <ConsumerHome 
      session={session} 
      categories={categories} 
      pendingProposals={pendingProposals}
      acceptedProposals={acceptedProposals}
      initialProposalsError={initialProposalsError}
      recentConsultations={recentConsultations}
      availableProviders={availableProviders}
    />
  );
}
