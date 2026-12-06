import { getAuthService } from "@/infrastructure/auth";
import ProviderHome from "@/components/provider/home/ProviderHome";
import { getProviderDashboard } from "@/application/provider/get-provider-dashboard";
import { ApiProviderHomeRepository } from "@/infrastructure/repositories/provider/api-provider-home-repository";
import { getServiceProposalsAction } from "@/app/prestador/mensajes/actions";
import { ServiceProposalSummary } from "@/domain/messaging/types";
import { getCurrentUserAction } from "@/app/api/me/actions";
import { ProviderCurrentUser } from "@/domain/user/types";
import { getProviderPerformanceSummary } from "@/application/provider/get-provider-performance-summary";
import { ApiProviderActivityRepository } from "@/infrastructure/repositories/provider/api-provider-activity-repository";
import { ApiProviderCollectionRepository } from "@/infrastructure/repositories/provider/api-provider-collection-repository";
import { ApiProviderReputationRepository } from "@/infrastructure/repositories/provider/api-provider-reputation-repository";
import { listMyWorkOrdersAction } from "@/app/work-orders/actions";
import { jobsAwaitingPayment } from "@/domain/work-order/awaiting-payment";

import { logger } from "@/infrastructure/logging/logger";

export default async function PrestadorHomePage() {
  let session = await getAuthService().getSession();
  let currentUser = null;
  try {
    currentUser = await getCurrentUserAction();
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

  const providerHomeRepo = new ApiProviderHomeRepository();
  const [dashboard, performance, workOrders] = await Promise.all([
    getProviderDashboard(session?.user.id ?? "", providerHomeRepo),
    getProviderPerformanceSummary({
      activity: new ApiProviderActivityRepository(),
      collections: new ApiProviderCollectionRepository(),
      reputation: new ApiProviderReputationRepository(),
    }),
    listMyWorkOrdersAction(),
  ]);

  let acceptedProposals: ServiceProposalSummary[] = [];
  try {
    const allProposals = await getServiceProposalsAction();
    acceptedProposals = allProposals.filter((p) => p.status === "accepted");
  } catch (error) {
    logger.debug("Error fetching service proposals:", { error });
  }

  const categoryName = currentUser?.role === "provider"
    ? (currentUser as ProviderCurrentUser).category?.name
    : undefined;

  return (
    <ProviderHome
      session={session}
      categoryName={categoryName}
      workRequests={dashboard.workRequests}
      scheduledJobs={acceptedProposals}
      awaitingPayment={workOrders.ok ? jobsAwaitingPayment(acceptedProposals, workOrders.workOrders) : []}
      performance={performance}
    />
  );
}
