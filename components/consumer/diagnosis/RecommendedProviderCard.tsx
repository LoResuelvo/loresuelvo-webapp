import React, { useState } from "react";
import { RecommendedProvider, ProblemAssessment } from "@/domain/messaging/types";
import { t } from "@/infrastructure/i18n/translations";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import type { ProviderHighlights } from "@/domain/provider/provider-highlights";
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
}

export function RecommendedProviderCard({
  provider,
  assessment,
  onContactProvider,
  status: controlledStatus,
  highlights,
}: RecommendedProviderCardProps) {
  const [internalStatus, setInternalStatus] = useState<ContactProviderStatus>("idle");
  const currentStatus = controlledStatus ?? internalStatus;

  const showButton = assessment?.outcome === "professional_required";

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
      className="relative flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 focus-within:ring-2 focus-within:ring-brand-primary/40"
      data-testid="recommended-provider"
    >
      <div className="flex min-w-0 flex-row items-start">
        <Avatar
          size="md"
          src={provider.profilePhotoUrl}
          alt={`${provider.name} ${provider.surname}`}
          initials={`${provider.name.charAt(0)}${provider.surname.charAt(0)}`}
          imgTestId={`avatar-img-${provider.id}`}
          fallbackTestId={`avatar-fallback-${provider.id}`}
        />
        <div className="ml-4 flex min-w-0 flex-col">
          <Link
            href={ROUTES.consumer.providerProfile(provider.id)}
            aria-label={t.aiDiagnosis.viewProviderProfile(`${provider.name} ${provider.surname}`)}
            className="truncate text-base font-semibold text-brand-primary after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {provider.name} {provider.surname}
          </Link>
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
            <span className="text-xs font-semibold text-brand-secondary bg-badge-success-bg border border-brand-secondary/25 px-3 py-1.5 rounded-md">
              {t.aiDiagnosis.jobRequestSent}
            </span>
          )}
          {currentStatus === "error" && (
            <div className="flex flex-col items-end gap-1.5">
              <span className="text-caption text-destructive text-right leading-tight max-w-[150px]">
                {t.aiDiagnosis.jobRequestError}
              </span>
              <Button variant="outline" size="lg" onClick={handleContact} className="border-brand-primary/30 px-4 text-brand-primary">
                {t.aiDiagnosis.retry}
              </Button>
            </div>
          )}
          {currentStatus === "duplicate" && (
            <span className="text-caption text-brand-accent-fg bg-brand-accent-soft border border-brand-accent/40 px-3 py-1.5 rounded-md text-right leading-tight max-w-[180px]">
              {t.aiDiagnosis.jobRequestDuplicate}
            </span>
          )}
        </div>
      )}
    </Card>
  );
}
