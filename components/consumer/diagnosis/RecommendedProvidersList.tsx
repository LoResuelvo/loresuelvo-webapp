import React from "react";
import { RecommendedProvider, ProblemAssessment } from "@/domain/messaging/types";
import { t } from "@/infrastructure/i18n/translations";
import InfoBanner from "@/components/messaging/InfoBanner";
import { cn } from "@/lib/utils";
import { RecommendedProviderCard } from "./RecommendedProviderCard";
import { useProvidersHighlights } from "./useProvidersHighlights";

const SCROLL_THRESHOLD = 5;

interface RecommendedProvidersListProps {
  providers?: RecommendedProvider[];
  diagnosisCompleted?: boolean;
  assessment?: ProblemAssessment;
  onContactProvider?: (providerId: number) => Promise<void>;
  className?: string;
}

export function RecommendedProvidersList({
  providers,
  diagnosisCompleted,
  assessment,
  onContactProvider,
  className,
}: RecommendedProvidersListProps) {
  const showList = assessment ? assessment.outcome === "professional_required" : diagnosisCompleted;
  const highlights = useProvidersHighlights(showList && providers ? providers.map((provider) => provider.id) : []);

  if (!showList) {
    return null;
  }

  if (!providers || providers.length === 0) {
    return (
      <div className={cn("flex flex-col gap-1", className)}>
        <h3 className="text-subtitle font-semibold text-brand-primary">{t.aiDiagnosis.recommendedProviders}</h3>
        <InfoBanner tone="info">{t.aiDiagnosis.noProvidersFound}</InfoBanner>
      </div>
    );
  }

  const total = providers.length;
  const needsScroll = total > SCROLL_THRESHOLD;

  const cards = (
    <div className="flex flex-col gap-3">
      {providers.map((provider) => (
        <RecommendedProviderCard
          key={provider.id}
          provider={provider}
          assessment={assessment}
          onContactProvider={onContactProvider}
          highlights={highlights[provider.id]}
        />
      ))}
    </div>
  );

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <h3 className="text-subtitle font-semibold text-brand-primary">{t.aiDiagnosis.recommendedProviders}</h3>
      <p data-testid="professionals-count" className="mt-0 text-body text-muted-foreground">
        {t.aiDiagnosis.professionalsCount(total)}
      </p>
      {needsScroll ? (
        <div className="rounded-md border border-border overflow-hidden">
          <div
            data-testid="providers-scroll-container"
            className="max-h-80 overflow-y-auto p-4 flex flex-col gap-3 [scrollbar-width:thin] [scrollbar-color:theme(colors.brand.primary)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-brand-primary [&::-webkit-scrollbar-thumb]:rounded-full"
          >
            {cards}
          </div>
        </div>
      ) : (
        cards
      )}
    </div>
  );
}
