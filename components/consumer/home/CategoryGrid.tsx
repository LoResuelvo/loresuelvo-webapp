import { Category } from "@/domain/shared/types";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import type { AvailableProvidersByCategory } from "@/application/consumer/count-available-providers";
import { cn } from "@/lib/utils";
import { categoryIcon } from "@/components/icons/category-icons";

interface CategoryGridProps {
  categories: Category[];
  availableProviders?: AvailableProvidersByCategory;
  className?: string;
}

function Availability({ count }: { readonly count: number | undefined }) {
  if (count === undefined) return null;
  if (count === 0) {
    return <span className="block text-sm text-muted-foreground">{t.consumerHome.noAvailableProviders}</span>;
  }
  return (
    <span className="flex items-center gap-1.5 text-sm font-medium text-badge-success-fg">
      <span aria-hidden="true" className="size-2 rounded-full bg-badge-success-fg" />
      {t.consumerHome.availableProviders(count)}
    </span>
  );
}

export default function CategoryGrid({ categories, availableProviders = {}, className }: CategoryGridProps) {
  return (
    <section aria-labelledby="explore-categories-title" className={cn("w-full", className)}>
      <div className="mb-5">
        <h2 id="explore-categories-title" className="text-title font-bold tracking-tight text-brand-primary mb-1">
          {t.consumerHome.exploreCategories}
        </h2>
        <p className="text-body text-muted-foreground">
          {t.consumerHome.exploreCategoriesSubtitle}
        </p>
      </div>

      {categories.length === 0 && (
        <div className="rounded-md border border-border bg-white p-6">
          <p className="text-body text-muted-foreground">{t.consumerShell.categoriesEmpty}</p>
          <Link href={ROUTES.consumer.aiMessages} className="mt-4 inline-flex min-h-11 items-center font-semibold text-brand-secondary underline underline-offset-4">
            {t.consumerShell.startDiagnosis}
          </Link>
        </div>
      )}
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
        {categories.map((category) => {
          const Icon = categoryIcon(category.icon ?? "");
          return (
            <li key={category.id}>
              <Link
                href={`${ROUTES.consumer.buscar}?category_id=${category.id}`}
                data-testid="category-card"
                className="group flex h-full items-start gap-4 rounded-xl border border-border bg-white p-4 transition-colors hover:border-brand-secondary/50 hover:bg-brand-neutral/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
              >
                <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-secondary/10 text-brand-secondary">
                  <Icon className="size-6" />
                </span>
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="block break-words text-lg font-semibold text-brand-primary group-hover:text-brand-secondary">
                    {category.name}
                  </span>
                  {category.description && <span className="block text-body leading-snug text-muted-foreground">{category.description}</span>}
                  <Availability count={availableProviders[category.id]} />
                </span>
                <ChevronRight aria-hidden="true" className="self-center size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand-secondary" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
