import { ProviderModule } from "@/domain/provider/Provider";
import type { ProviderProfile } from "@/domain/provider/types";
import type { AuthSession } from "@/infrastructure/auth/types";
import { t } from "@/infrastructure/i18n/translations";
import { Avatar } from "@/components/ui/avatar";
import { RatingStars } from "@/components/ui/rating-stars";
import Sidebar from "@/components/consumer/Sidebar";
import ConsumerHeader from "@/components/consumer/home/ConsumerHeader";
import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { ProviderIdentityBadge } from "./ProviderIdentityBadge";
import ProviderProfileContact from "./ProviderProfileContact";
import { ProviderWorkOrderItem } from "./ProviderWorkOrderItem";

interface ProviderProfileViewProps {
  provider: ProviderProfile;
  session: AuthSession | null;
  returnCategoryId?: number;
}

export default function ProviderProfileView({ provider, session, returnCategoryId }: ProviderProfileViewProps) {
  const displayName = ProviderModule.getDisplayName(provider);
  const { rating, reviews, workOrders } = provider;
  const searchCategoryId = returnCategoryId ?? provider.categoryId;
  const searchHref = searchCategoryId
    ? `${ROUTES.consumer.buscar}?category_id=${searchCategoryId}`
    : ROUTES.consumer.buscar;
  const coverageZones = provider.coverageZones ?? [];

  return (
    <div className="min-h-screen bg-brand-neutral/30 flex font-sans text-brand-primary">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ConsumerHeader session={session} />

        <main className="flex-1 p-4 sm:p-8 lg:p-10">
          <div className="mx-auto w-full max-w-4xl">
            <Link
              href={searchHref}
              className="mb-4 inline-flex rounded-md px-1 py-2 text-body font-semibold text-brand-secondary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
            >
              ← {t.consumerUx.providerProfile.backToSearch}
            </Link>

            <div className="divide-y divide-border rounded-lg border border-border bg-white">
              <section aria-labelledby="provider-profile-title" className="p-5 sm:p-6">
                <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                  <Avatar
                    src={provider.profilePhotoUrl}
                    alt={`${t.consumerSearch.profile.photoAlt} ${displayName}`}
                    size="xl"
                    initials={ProviderModule.getInitials(provider)}
                    imgTestId="provider-profile-photo"
                  />

                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <div className="flex flex-col items-center gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                      <h1 id="provider-profile-title" className="break-words text-heading font-bold text-brand-primary">
                        {displayName}
                      </h1>
                      <ProviderIdentityBadge identityVerified={provider.identityVerified} />
                    </div>
                    <p className="mt-1 text-body text-muted-foreground">
                      <span className="sr-only">{t.consumerSearch.profile.categoryLabel}: </span>
                      <span>{provider.categoryName}</span>
                    </p>
                    <div
                      role="group"
                      aria-label={t.consumerSearch.profile.ratingLabel}
                      className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start"
                    >
                      {reviews > 0 ? (
                        <>
                          <RatingStars rating={rating} />
                          <span className="text-body font-bold text-brand-primary tabular-nums">
                            {rating.toFixed(1)}
                          </span>
                          <span className="text-body text-muted-foreground">·</span>
                          <span className="text-body text-muted-foreground">
                            {t.consumerSearch.profile.reviewsCount(reviews)}
                          </span>
                        </>
                      ) : (
                        <span className="text-body text-muted-foreground">{t.consumerSearch.profile.reviewsEmpty}</span>
                      )}
                    </div>
                    <div className="mt-5 flex justify-center sm:justify-start">
                      <ProviderProfileContact provider={provider} />
                    </div>
                  </div>
                </div>
              </section>

              <section aria-labelledby="provider-coverage-title" className="p-5 sm:p-6">
                <h2 id="provider-coverage-title" className="text-subtitle font-bold text-brand-primary">
                  {t.consumerUx.providerProfile.coverageTitle}
                </h2>
                {coverageZones.length > 0 ? (
                  <ul className="mt-3 flex flex-wrap gap-2" role="list">
                    {coverageZones.map((zone) => (
                      <li
                        key={zone.id}
                        className="rounded-md border border-border bg-brand-neutral/50 px-2.5 py-1 text-small text-foreground"
                      >
                        {zone.name}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p role="status" className="mt-3 text-body text-muted-foreground">
                    {t.consumerUx.providerProfile.noCoverageMessage}
                  </p>
                )}
              </section>

              <section aria-labelledby="provider-work-history-title" className="p-5 sm:p-6">
                <h2 id="provider-work-history-title" className="text-subtitle font-bold text-brand-primary">
                  {t.consumerSearch.profile.historyTitle}
                </h2>
                {workOrders.length > 0 ? (
                  <ul className="mt-1 min-w-0 divide-y divide-border" role="list">
                    {workOrders.map((workOrder) => (
                      <ProviderWorkOrderItem key={workOrder.id} workOrder={workOrder} />
                    ))}
                  </ul>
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
