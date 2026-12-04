import Link from "next/link";
import type { ClaimReference } from "@/domain/claim/types";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";

export function ClaimOperationLink({ reference, isConsumer }: {
  reference: ClaimReference;
  isConsumer: boolean;
}) {
  const route = isConsumer ? ROUTES.consumer.claims : ROUTES.provider.claims;
  const query = new URLSearchParams({ operation: `${reference.kind}:${reference.id}` });
  return (
    <Link href={`${route}?${query}`} className="inline-flex rounded-sm text-xs font-medium text-muted-foreground underline underline-offset-2 hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary">
      {t.claims.startClaim}
    </Link>
  );
}
