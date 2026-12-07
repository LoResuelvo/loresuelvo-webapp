import { MapPin, ShieldCheck, Star } from "lucide-react";
import type { ProviderHighlights } from "@/domain/provider/provider-highlights";
import { t } from "@/infrastructure/i18n/translations";
import { reputationRating } from "@/components/provider/reputation/reputation-format";

const SHOWN_ZONES = 2;

export function ProviderHighlightsLine({ highlights }: { readonly highlights: ProviderHighlights }) {
  const labels = t.aiDiagnosis.highlights;
  const shownZones = highlights.zones.slice(0, SHOWN_ZONES);
  const hiddenZones = highlights.zones.length - shownZones.length;

  return (
    <div data-testid="provider-highlights" className="mt-1 space-y-1 text-sm text-muted-foreground">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {highlights.rating === null ? (
          <span>{labels.noReviews}</span>
        ) : (
          <span className="inline-flex items-center gap-1">
            <Star aria-hidden="true" className="size-4 fill-brand-accent text-brand-accent" />
            <span className="font-semibold text-foreground">{reputationRating(highlights.rating)}</span>
            {labels.reviews(highlights.reviews)}
          </span>
        )}
        {highlights.identityVerified && (
          <span className="inline-flex items-center gap-1 font-medium text-badge-success-fg">
            <ShieldCheck aria-hidden="true" className="size-4" />
            {t.consumerSearch.identityVerified}
          </span>
        )}
      </p>
      {shownZones.length > 0 && (
        <p className="flex items-start gap-1">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-secondary" />
          {labels.zones(shownZones, hiddenZones)}
        </p>
      )}
    </div>
  );
}
