import Link from "next/link";
import { ChevronRight, MapPin, Star } from "lucide-react";
import type { ProviderProfile } from "@/domain/provider/types";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import { reputationRating } from "@/components/provider/reputation/reputation-format";

export default function ProviderProfileDetails({ profile }: { readonly profile: ProviderProfile }) {
  const labels = t.profile.providerDetails;
  const zones = profile.coverageZones ?? [];

  return (
    <dl className="grid gap-x-8 gap-y-5 border-t border-brand-line pt-5 sm:grid-cols-2">
      <div className="space-y-2">
        <dt className="text-body font-medium text-muted-foreground">{labels.ratingTitle}</dt>
        <dd data-testid="profile-rating" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body">
          {profile.reviews > 0 ? (
            <>
              <Star aria-hidden="true" className="size-5 fill-brand-accent text-brand-accent" />
              <span className="text-lg font-semibold tabular-nums">{reputationRating(profile.rating)}</span>
              <span className="text-muted-foreground">· {labels.reviews(profile.reviews)}</span>
            </>
          ) : (
            <span className="text-muted-foreground">{labels.noReviews}</span>
          )}
        </dd>
        <dd>
          <Link
            href={ROUTES.provider.reputation}
            className="inline-flex min-h-10 items-center gap-1 text-body font-medium text-brand-secondary hover:underline focus-visible:outline-2 focus-visible:outline-brand-secondary"
          >
            {labels.viewReviews}
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        </dd>
      </div>
      <div className="space-y-2">
        <dt className="text-body font-medium text-muted-foreground">{labels.zonesTitle}</dt>
        <dd>
          {zones.length > 0 ? (
            <ul data-testid="profile-zones" className="flex flex-wrap gap-2">
              {zones.map((zone) => (
                <li key={zone.id} className="inline-flex items-center gap-1 rounded-full bg-brand-neutral px-3 py-1 text-body">
                  <MapPin aria-hidden="true" className="size-4 text-brand-secondary" />
                  {zone.name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-body text-muted-foreground">{labels.noZones}</p>
          )}
        </dd>
      </div>
    </dl>
  );
}
