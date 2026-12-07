import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import { cn } from "@/lib/utils";
import type { Category } from "@/domain/shared/types";
import { categoryIcon } from "@/components/icons/category-icons";

interface CategoryHeaderProps {
  category: Category | null;
  className?: string;
}

export default function CategoryHeader({ category, className }: CategoryHeaderProps) {
  const { header } = t.consumerSearch;
  const categoryName = category?.name ?? null;
  const title = categoryName ? header.titleForCategory(categoryName) : header.title;
  const Icon = category ? categoryIcon(category.icon ?? "") : null;

  return (
    <div className={cn("mb-8", className)}>
      <nav aria-label={header.breadcrumbLabel} className="mb-3">
        <ol className="flex items-center gap-1.5 text-small text-muted-foreground">
          <li>
            <Link
              href={ROUTES.consumer.home}
              className="inline-flex items-center gap-1.5 rounded-sm font-medium hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {header.categoriesLink}
            </Link>
          </li>
          {categoryName && (
            <>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-brand-primary">
                {categoryName}
              </li>
            </>
          )}
        </ol>
      </nav>

      <div className="flex items-start gap-4">
        {Icon && (
          <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-secondary/10 text-brand-secondary">
            <Icon className="size-6" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-3xl font-extrabold tracking-tight text-brand-primary">{title}</h2>
          {category?.description && <p className="mt-1 text-body text-muted-foreground">{category.description}</p>}
        </div>
      </div>
    </div>
  );
}
