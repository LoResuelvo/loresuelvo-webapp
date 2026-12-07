import { MessageCircle, User, ArrowRight, BriefcaseBusiness } from "lucide-react";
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
  const copy = t.consumerSearch.providerCard;
  const displayName = Provider.getDisplayName(provider);
  const ratingSummary = Provider.getRatingSummary(provider);
  const reviewCount = provider.reviews ?? 0;
  const reviewLabel = reviewCount === 1 ? copy.review : copy.reviews;
  const completedJobs = provider.jobs ?? 0;
  const profileHref = searchCategoryId !== undefined
    ? `${ROUTES.consumer.providerProfile(provider.id)}?category_id=${searchCategoryId}`
    : ROUTES.consumer.providerProfile(provider.id);

  return (
    <article
      className={cn(
        "provider-card group relative flex flex-col items-start gap-4 rounded-lg border border-border bg-white p-5 transition-[border-color,box-shadow] duration-200 hover:border-brand-secondary/50 hover:shadow-sm has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-brand-secondary sm:flex-row sm:items-center sm:gap-6 sm:px-5 sm:py-4",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
        <div className="relative flex size-16 shrink-0 select-none items-center justify-center overflow-hidden rounded-md border border-border/60 bg-muted">
          {provider.profilePhotoUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={provider.profilePhotoUrl}
              alt={`${copy.photoAlt} ${displayName}`}
              className="size-full object-cover"
              data-testid="provider-profile-photo"
            />
          ) : (
            <div className="flex size-12 items-center justify-center rounded-full border-2 border-white bg-brand-neutral-strong shadow-sm">
              <User className="size-6 text-muted-foreground" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="min-w-0 max-w-full break-words text-subtitle font-bold leading-tight text-brand-primary transition-colors group-hover:text-brand-secondary">
              {displayName}
            </h2>
            <ProviderIdentityBadge identityVerified={provider.identityVerified} />
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {ratingSummary.hasReviews ? (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <RatingStars rating={provider.rating} starClassName="size-5" />
                <span className="text-base font-bold leading-none text-foreground">
                  {ratingSummary.formattedRating}
                </span>
                <span className="whitespace-nowrap text-base leading-none text-muted-foreground">
                  ({reviewCount} {reviewLabel})
                </span>
              </div>
            ) : (
              <span className="inline-flex rounded-sm border border-border bg-muted px-2 py-0.5 text-sm font-semibold text-foreground">
                {copy.newProvider}
              </span>
            )}

            {completedJobs > 0 && (
              <span className="flex items-center gap-1.5 whitespace-nowrap text-base text-muted-foreground">
                <BriefcaseBusiness className="size-4 shrink-0" aria-hidden="true" />
                {copy.completedJobs(completedJobs)}
              </span>
            )}
          </div>

          {provider.description && (
            <p className="line-clamp-2 text-base leading-relaxed text-muted-foreground">
              {provider.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex w-full shrink-0 flex-col items-center gap-2 border-t border-border pt-3 sm:w-auto sm:items-stretch sm:border-t-0 sm:pt-0">
        <Button
          variant="brand"
          type="button"
          onClick={() => onContact?.(provider)}
          className="relative z-10 h-11 w-full cursor-pointer px-5 text-base font-semibold sm:w-auto"
        >
          <MessageCircle className="mr-2 size-5" aria-hidden="true" />
          {t.consumerSearch.contactBtn}
        </Button>

        <Link
          href={profileHref}
          aria-label={`${t.consumerSearch.profileBtn} ${displayName}`}
          className="inline-flex min-h-10 items-center justify-center gap-1 whitespace-nowrap text-base font-bold text-brand-secondary underline-offset-4 hover:underline focus-visible:outline-none after:absolute after:inset-0 after:rounded-lg after:content-['']"
        >
          {t.consumerSearch.profileBtn}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
