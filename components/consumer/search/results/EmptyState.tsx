import { LayoutGrid, MapPinOff } from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  variant: "no-category" | "no-results";
  className?: string;
}

export default function EmptyState({ variant, className }: EmptyStateProps) {
  const searchEmpty = t.consumerUx.searchEmpty;
  const copy = variant === "no-category" ? searchEmpty.noCategory : searchEmpty.noResults;
  const Icon = variant === "no-category" ? LayoutGrid : MapPinOff;

  return (
    <section
      aria-labelledby="search-empty-title"
      className={cn("flex flex-col items-start gap-4 rounded-lg border border-border bg-white p-6 sm:flex-row sm:gap-5", className)}
    >
      <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-6" />
      </span>
      <div className="min-w-0 space-y-2">
        <h2 id="search-empty-title" className="text-subtitle font-bold text-brand-primary">
          {copy.title}
        </h2>
        <p className="text-body-lg text-muted-foreground">{copy.description}</p>
        <nav aria-label={searchEmpty.navigationLabel} className="flex flex-wrap gap-3 pt-2">
          <Link
            href={ROUTES.consumer.home}
            className="inline-flex min-h-11 items-center rounded-lg bg-brand-primary px-5 text-body font-semibold text-white hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
          >
            {searchEmpty.changeCategory}
          </Link>
          <Link
            href={ROUTES.consumer.aiMessages}
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-white px-5 text-body font-semibold text-brand-secondary hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
          >
            {searchEmpty.goToAssistant}
          </Link>
        </nav>
      </div>
    </section>
  );
}
