import { BriefcaseBusiness } from "lucide-react";
import { ProviderModule } from "@/domain/provider/Provider";
import type { ProviderProfile } from "@/domain/provider/types";
import type { AuthSession } from "@/infrastructure/auth/types";
import { t } from "@/infrastructure/i18n/translations";
import { Avatar } from "@/components/ui/avatar";
import Sidebar from "@/components/consumer/Sidebar";
import ConsumerHeader from "@/components/consumer/home/ConsumerHeader";
import BackLink from "@/components/shared/BackLink";
import { providerProfileReturnHref, type ProviderProfileOrigin } from "@/lib/provider-profile-origin";
import { ProviderIdentityBadge } from "./ProviderIdentityBadge";
import ProviderProfileContact from "./ProviderProfileContact";
import { ProviderReviewSummary } from "./ProviderReviewSummary";
import { ProviderWorkHistory } from "./ProviderWorkHistory";

interface ProviderProfileViewProps {
  provider: ProviderProfile;
  session: AuthSession | null;
  origin?: ProviderProfileOrigin;
}

export default function ProviderProfileView({
  provider,
  session,
  origin = { kind: "search" },
}: ProviderProfileViewProps) {
  const displayName = ProviderModule.getDisplayName(provider);
  const { rating, reviews, workOrders } = provider;

  return (
    <div className="min-h-screen bg-brand-neutral/30 flex font-sans text-brand-primary">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ConsumerHeader session={session} />

        <main className="flex-1 p-4 sm:p-8 lg:p-10">
          <div className="mx-auto w-full max-w-4xl space-y-6">
            <BackLink href={providerProfileReturnHref(provider.id, origin, provider.categoryId)} />

            <section
              aria-labelledby="provider-profile-title"
              className="rounded-lg border border-border bg-white p-5 sm:p-6"
            >
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                <Avatar
                  src={provider.profilePhotoUrl}
                  alt={`${t.consumerSearch.profile.photoAlt} ${displayName}`}
                  name={displayName}
                  size="xl"
                  initials={ProviderModule.getInitials(provider)}
                  imgTestId="provider-profile-photo"
                />

                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <div className="flex flex-col items-center gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                    <h1 id="provider-profile-title" className="break-words text-title font-bold text-brand-primary">
                      {displayName}
                    </h1>
                    <ProviderIdentityBadge identityVerified={provider.identityVerified} />
                  </div>
                  <p className="mt-1 text-body-lg text-muted-foreground">
                    <span className="sr-only">{t.consumerSearch.profile.categoryLabel}: </span>
                    <span>{provider.categoryName}</span>
                  </p>
                  {workOrders.length > 0 && (
                    <p className="mt-2 flex items-center justify-center gap-1.5 text-body text-muted-foreground sm:justify-start">
                      <BriefcaseBusiness className="size-5 shrink-0" aria-hidden="true" />
                      {t.consumerSearch.providerCard.completedJobs(workOrders.length)}
                    </p>
                  )}
                  <ProviderProfileContact provider={provider} className="mt-5 w-full sm:w-auto" />
                </div>
              </div>
            </section>

            <div className="grid gap-8 rounded-lg border border-border bg-white p-5 sm:p-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
              <ProviderReviewSummary rating={rating} reviews={reviews} workOrders={workOrders} />

              <section aria-labelledby="provider-work-history-title" className="min-w-0 border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                <h2 id="provider-work-history-title" className="text-subtitle font-bold text-brand-primary">
                  {t.consumerSearch.profile.historyTitle}
                </h2>
                {workOrders.length > 0 ? (
                  <>
                    <ProviderWorkHistory workOrders={workOrders} />
                    <div className="mt-6 flex flex-col items-start gap-3 rounded-lg bg-brand-neutral/50 p-4">
                      <p className="text-body-lg text-brand-primary">{t.consumerUx.providerProfile.requestHint}</p>
                      <ProviderProfileContact provider={provider} className="w-full sm:w-auto" />
                    </div>
                  </>
                ) : (
                  <p className="mt-4 break-words text-body text-muted-foreground">
                    {t.consumerSearch.profile.historyEmpty}
                  </p>
                )}
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
