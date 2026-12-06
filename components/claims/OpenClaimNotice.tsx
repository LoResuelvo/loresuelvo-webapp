import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";

export function OpenClaimNotice({ claimId, isConsumer }: { claimId: number; isConsumer: boolean }) {
  const route = isConsumer ? ROUTES.consumer.claims : ROUTES.provider.claims;
  const query = new URLSearchParams({ claim: String(claimId) });

  return (
    <p data-testid="work-order-open-claim" className="text-body-sm text-foreground">
      {t.claims.openClaimOnJob}{" "}
      <Link
        href={`${route}?${query}`}
        className="rounded-sm font-medium text-brand-primary underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
      >
        {t.claims.viewClaim}
      </Link>
    </p>
  );
}
