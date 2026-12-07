import React, { useState } from "react";
import { RecommendedProvider, ProblemAssessment } from "@/domain/messaging/types";
import { t } from "@/infrastructure/i18n/translations";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import type { ProviderHighlights } from "@/domain/provider/provider-highlights";
import { Provider } from "@/domain/provider/Provider";
import { ProviderIdentityBadge } from "@/components/consumer/provider-profile/ProviderIdentityBadge";
import { ProviderHighlightsLine } from "./ProviderHighlightsLine";

export type ContactProviderStatus = "idle" | "contacting" | "contacted" | "duplicate" | "error";

export function getContactErrorStatus(err: unknown): "duplicate" | "error" {
  const status =
    err && typeof err === "object" && "status" in err
      ? (err as { status: unknown }).status
      : undefined;
  const message = err instanceof Error ? err.message : String(err);
  if (status === 409 || message.includes("409") || message.includes("Ya existe")) {
    return "duplicate";
  }
  return "error";
}

export interface RecommendedProviderCardProps {
  provider: RecommendedProvider;
  assessment?: ProblemAssessment;
  onContactProvider?: (providerId: number) => Promise<void>;
  status?: ContactProviderStatus;
  highlights?: ProviderHighlights;
  profileHref?: string;
}

export function RecommendedProviderCard({
  provider,
  assessment,
  onContactProvider,
  status: controlledStatus,
  highlights,
  profileHref = ROUTES.consumer.providerProfile(provider.id),
}: RecommendedProviderCardProps) {
  const [internalStatus, setInternalStatus] = useState<ContactProviderStatus>("idle");
  const currentStatus = controlledStatus ?? internalStatus;

  const showButton = assessment?.outcome === "professional_required";
  const displayName = Provider.getDisplayName(provider);

  const handleContact = async () => {
    setInternalStatus("contacting");
    try {
      if (onContactProvider) {
        await onContactProvider(provider.id);
      }
      setInternalStatus("contacted");
    } catch (err: unknown) {
      setInternalStatus(getContactErrorStatus(err));
    }
  };

  return (
    <Card
      variant="interactive"
      className="relative flex flex-col gap-3 p-4 focus-within:ring-2 focus-within:ring-brand-primary/40"
      data-testid="recommended-provider"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-row items-start">
          <Avatar
            size="md"
            src={provider.profilePhotoUrl}
            alt={displayName}
            name={displayName}
            initials={Provider.getInitials(provider)}
            imgTestId={`avatar-img-${provider.id}`}
            fallbackTestId={`avatar-fallback-${provider.id}`}
          />
          <div className="ml-4 flex min-w-0 flex-col">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <Link
                href={profileHref}
                aria-label={t.aiDiagnosis.viewProviderProfile(displayName)}
                className="min-w-0 break-words text-base font-semibold text-brand-primary after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
              >
                {displayName}
              </Link>
              {highlights && <ProviderIdentityBadge identityVerified={highlights.identityVerified} />}
            </div>
            <span className="text-body text-muted-foreground">{provider.categoryName}</span>
            {highlights && <ProviderHighlightsLine highlights={highlights} />}
          </div>
        </div>

        {showButton && (
          <div className="relative z-10 flex shrink-0 flex-col items-stretch gap-1 sm:items-end">
            {currentStatus === "idle" && (
              <Button variant="outline" size="lg" onClick={handleContact} className="border-brand-primary/30 px-4 text-brand-primary">
                {t.aiDiagnosis.contactProvider}
              </Button>
            )}
            {currentStatus === "contacting" && (
              <Button variant="outline" size="lg" disabled className="px-4">
                {t.aiDiagnosis.jobRequestSending}
              </Button>
            )}
            {currentStatus === "contacted" && (
              <span className="text-small font-semibold text-brand-secondary bg-badge-success-bg border border-brand-secondary/25 px-3 py-1.5 rounded-md">
                {t.aiDiagnosis.jobRequestSent}
              </span>
            )}
            {currentStatus === "error" && (
              <div className="flex flex-col items-end gap-1.5">
                <span className="text-small text-destructive text-right leading-tight max-w-[150px]">
                  {t.aiDiagnosis.jobRequestError}
                </span>
                <Button variant="outline" size="lg" onClick={handleContact} className="border-brand-primary/30 px-4 text-brand-primary">
                  {t.aiDiagnosis.retry}
                </Button>
              </div>
            )}
            {currentStatus === "duplicate" && (
              <span className="text-small text-brand-accent-fg bg-brand-accent-soft border border-brand-accent/40 px-3 py-1.5 rounded-md text-right leading-tight max-w-[180px]">
                {t.aiDiagnosis.jobRequestDuplicate}
              </span>
            )}
          </div>
        )}
      </div>
      {provider.recommendationReason && (
        <p data-testid="recommendation-reason" className="border-t border-border pt-3 text-body leading-relaxed text-foreground">
          {provider.recommendationReason}
        </p>
      )}
    </Card>
  );
}
