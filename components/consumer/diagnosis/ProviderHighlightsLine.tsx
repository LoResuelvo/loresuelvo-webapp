import { BriefcaseBusiness } from "lucide-react";
import type { ProviderHighlights } from "@/domain/provider/provider-highlights";
import { RatingStars } from "@/components/ui/rating-stars";
import { t } from "@/infrastructure/i18n/translations";
import { reputationRating } from "@/components/provider/reputation/reputation-format";

export function ProviderHighlightsLine({ highlights }: { readonly highlights: ProviderHighlights }) {
  const copy = t.consumerSearch.providerCard;

  return (
    <div data-testid="provider-highlights" className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-body text-muted-foreground">
      {highlights.rating === null ? (
        <span className="inline-flex rounded-sm border border-border bg-muted px-2 py-0.5 text-small font-semibold text-foreground">
          {copy.newProvider}
        </span>
      ) : (
        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
          <RatingStars rating={highlights.rating} starClassName="size-4" />
          <span className="font-bold text-foreground">{reputationRating(highlights.rating)}</span>
          <span className="whitespace-nowrap">
            ({highlights.reviews} {highlights.reviews === 1 ? copy.review : copy.reviews})
          </span>
        </span>
      )}
      {highlights.completedJobs > 0 && (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <BriefcaseBusiness className="size-4 shrink-0" aria-hidden="true" />
          {copy.completedJobs(highlights.completedJobs)}
        </span>
      )}
    </div>
  );
}
