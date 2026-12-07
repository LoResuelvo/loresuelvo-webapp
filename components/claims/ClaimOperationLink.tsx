import Link from "next/link";
import { ChevronRight } from "lucide-react";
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
    <Link href={`${route}?${query}`} className="inline-flex min-h-8 items-center gap-1 rounded-sm text-sm font-medium text-brand-primary hover:text-brand-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary">
      {t.claims.startClaim}
      <ChevronRight aria-hidden="true" className="size-4" />
    </Link>
  );
}
