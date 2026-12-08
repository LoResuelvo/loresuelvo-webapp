"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useIdentityVerification } from "@/components/onboarding/useIdentityVerification";
import { classifyIdentityVerificationStatus } from "@/domain/identity-verification/result";
import type { IdentityVerificationStatus } from "@/domain/identity-verification/types";
import { t } from "@/infrastructure/i18n/translations";

const statusMessage = {
  not_started: t.profile.identityNotVerified,
  pending: t.profile.identityVerification.pending,
  declined: t.profile.identityVerification.declined,
  abandoned: t.profile.identityVerification.incomplete,
  expired: t.profile.identityVerification.incomplete,
} as const;

export default function ProviderIdentityVerification({ status }: { readonly status: IdentityVerificationStatus }) {
  const router = useRouter();
  const identity = useIdentityVerification(status);
  const kind = classifyIdentityVerificationStatus(status);

  useEffect(() => {
    if (identity.status === "approved" && status !== "approved") router.refresh();
  }, [identity.status, status, router]);

  if (kind === "verified") return null;

  const canStart = kind !== "pending";
  const actionLabel = kind === "not_started"
    ? t.profile.identityVerification.verify
    : t.profile.identityVerification.verifyAgain;

  return (
    <div className="space-y-3">
      <p className="text-body text-muted-foreground">{statusMessage[kind]}</p>
      {canStart && (
        <div className="space-y-2">
          <p className="text-body text-muted-foreground">{t.profile.identityVerification.benefit}</p>
          <Button type="button" variant="brand" onClick={identity.start} disabled={identity.isStarting}>
            {identity.isStarting ? t.onboarding.identityVerification.starting : actionLabel}
          </Button>
          {identity.error && (
            <p role="alert" className="text-body text-destructive">{identity.error}</p>
          )}
        </div>
      )}
    </div>
  );
}
