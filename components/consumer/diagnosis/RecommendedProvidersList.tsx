import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { RecommendedProvider, ProblemAssessment } from "@/domain/messaging/types";
import { isRankedByAssistant, rankByReputation, type ProviderHighlights } from "@/domain/provider/provider-highlights";
import { t } from "@/infrastructure/i18n/translations";
import InfoBanner from "@/components/messaging/InfoBanner";
import { Button } from "@/components/ui/button";
import { providerProfileHref } from "@/lib/provider-profile-origin";
import { cn } from "@/lib/utils";
import { RecommendedProviderCard } from "./RecommendedProviderCard";
import { useProvidersHighlights } from "./useProvidersHighlights";

const PROVIDERS_PER_STEP = 3;

interface RecommendedProvidersListProps {
  providers?: RecommendedProvider[];
  diagnosisCompleted?: boolean;
  assessment?: ProblemAssessment;
  onContactProvider?: (providerId: number) => Promise<void>;
  conversationId?: string | null;
  className?: string;
}

function orderedProviders(
  providers: RecommendedProvider[],
  rankedByAssistant: boolean,
  { highlights, isLoaded }: { highlights: Readonly<Record<number, ProviderHighlights>>; isLoaded: boolean },
): RecommendedProvider[] | null {
  if (rankedByAssistant) return providers;
  return isLoaded ? rankByReputation(providers, highlights) : null;
}

export function RecommendedProvidersList({
  providers,
  diagnosisCompleted,
  assessment,
  onContactProvider,
  conversationId,
  className,
}: RecommendedProvidersListProps) {
  const [visibleCount, setVisibleCount] = useState(PROVIDERS_PER_STEP);
  const showList = assessment ? assessment.outcome === "professional_required" : diagnosisCompleted;
  const { highlights, isLoaded } = useProvidersHighlights(
    showList && providers ? providers.map((provider) => provider.id) : []
  );

  if (!showList) {
    return null;
  }

  const title = <h3 className="text-subtitle font-semibold text-brand-primary">{t.aiDiagnosis.recommendedProviders}</h3>;

  if (!providers || providers.length === 0) {
    return (
      <div className={cn("flex flex-col gap-1", className)}>
        {title}
        <InfoBanner tone="info">{t.aiDiagnosis.noProvidersFound}</InfoBanner>
      </div>
    );
  }

  const rankedByAssistant = isRankedByAssistant(providers);
  const ordered = orderedProviders(providers, rankedByAssistant, { highlights, isLoaded });
  const remaining = providers.length - visibleCount;
  const categoryName = assessment?.problemCategory?.name ?? providers[0].categoryName;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {title}
      <p data-testid="recommended-providers-hint" className="mt-0 text-body text-muted-foreground">
        {rankedByAssistant
          ? t.aiDiagnosis.assistantRankingHint
          : t.aiDiagnosis.providersInZone(providers.length, categoryName)}
      </p>
      {ordered ? (
        <div className="flex flex-col gap-3">
          {ordered.slice(0, visibleCount).map((provider) => (
            <RecommendedProviderCard
              key={provider.id}
              provider={provider}
              assessment={assessment}
              onContactProvider={onContactProvider}
              highlights={highlights[provider.id]}
              profileHref={providerProfileHref(
                provider.id,
                conversationId ? { kind: "assistant", conversationId } : { kind: "search" },
              )}
            />
          ))}
        </div>
      ) : (
        <p role="status" className="text-body text-muted-foreground">
          {t.aiDiagnosis.loadingProviders}
        </p>
      )}
      {ordered && remaining > 0 && (
        <Button
          type="button"
          variant="outline"
          onClick={() => setVisibleCount((count) => count + PROVIDERS_PER_STEP)}
          className="group h-11 self-start px-4 text-body font-semibold text-brand-primary"
        >
          {t.aiDiagnosis.showMoreProviders(remaining)}
          <ChevronDown
            className="size-4 transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </Button>
      )}
    </div>
  );
}
