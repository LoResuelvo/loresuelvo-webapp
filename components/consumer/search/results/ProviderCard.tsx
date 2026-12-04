import { MessageCircle, User, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Provider as ProviderType } from "@/domain/provider/types";
import { Provider } from "@/domain/provider/Provider";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/ui/rating-stars";
import { t } from "@/infrastructure/i18n/translations";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { ProviderIdentityBadge } from "@/components/consumer/provider-profile/ProviderIdentityBadge";

interface ProviderCardProps {
  provider: ProviderType;
  className?: string;
  searchCategoryId?: number;
  onContact?: (provider: ProviderType) => void;
}

export default function ProviderCard({ provider, className, searchCategoryId, onContact }: ProviderCardProps) {
  const displayName = Provider.getDisplayName(provider);
  const ratingSummary = Provider.getRatingSummary(provider);
  const reviewCount = provider.reviews ?? 0;
  const reviewLabel = reviewCount === 1 ? t.consumerSearch.providerCard.review : t.consumerSearch.providerCard.reviews;
  const hasReviews = ratingSummary.hasReviews;
  const profileHref = searchCategoryId !== undefined
    ? `${ROUTES.consumer.providerProfile(provider.id)}?category_id=${searchCategoryId}`
    : ROUTES.consumer.providerProfile(provider.id);

  return (
    <div
      className={cn(
        "provider-card bg-white rounded-lg p-5 sm:p-6 border border-border hover:border-border transition-colors duration-200 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between relative group",
        className
      )}
    >
      <div className="flex gap-4 sm:gap-5 items-center min-w-0 flex-1">
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-md bg-muted flex items-center justify-center border border-border/60 flex-shrink-0 select-none overflow-hidden relative">
          {provider.profilePhotoUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={provider.profilePhotoUrl}
              alt={`${t.consumerSearch.providerCard.photoAlt} ${displayName}`}
              className="w-full h-full object-cover"
              data-testid="provider-profile-photo"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-brand-neutral-strong flex items-center justify-center border-2 border-white shadow-sm">
              <User className="w-6 h-6 text-muted-foreground" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <h4 className="min-w-0 max-w-full text-subtitle font-bold text-brand-primary break-words leading-tight group-hover:text-brand-secondary transition-colors">
              <span>{displayName}</span>
            </h4>
            <ProviderIdentityBadge identityVerified={provider.identityVerified} />
          </div>

          {hasReviews ? (
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <RatingStars rating={provider.rating} />
              <span className="text-small font-bold text-foreground leading-none">
                {ratingSummary.formattedRating}
              </span>
              <span className="text-small text-muted-foreground/70 leading-none">
                ({reviewCount} {reviewLabel})
              </span>
            </div>
          ) : (
            <span className="mt-1.5 inline-flex rounded-sm border border-brand-tertiary/60 bg-brand-tertiary/20 px-2 py-0.5 text-caption font-semibold text-brand-primary">
              {t.consumerSearch.providerCard.newProvider}
            </span>
          )}

          {provider.description && (
            <p className="text-small text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
              {provider.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-border flex-shrink-0">
        <Button
          variant="brand"
          type="button"
          onClick={() => onContact?.(provider)}
          className="font-semibold text-small h-9 px-4 w-full sm:w-auto cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 mr-2" aria-hidden="true" />
          {t.consumerSearch.contactBtn}
        </Button>

        <Button
          asChild
          variant="link"
          className="text-brand-secondary font-bold text-small p-0 h-auto flex items-center gap-0.5 group/link whitespace-nowrap"
        >
          <Link
            href={profileHref}
            aria-label={`${t.consumerSearch.profileBtn} ${displayName}`}
          >
            {t.consumerSearch.profileBtn}
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-0.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
