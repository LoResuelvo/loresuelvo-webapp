import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import { cn } from "@/lib/utils";
import type { Category } from "@/domain/shared/types";
import { categoryIcon } from "@/components/icons/category-icons";

interface CategoryHeaderProps {
  category: Category | null;
  summary?: string;
  summaryId?: string;
  className?: string;
}

export default function CategoryHeader({ category, summary, summaryId, className }: CategoryHeaderProps) {
  const { header } = t.consumerSearch;
  const title = category ? header.titleForCategory(category.name) : header.title;
  const Icon = category ? categoryIcon(category.icon ?? "") : null;

  return (
    <div className={cn("mb-6", className)}>
      <Link
        href={ROUTES.consumer.home}
        className="-ml-2 mb-3 inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-base font-semibold text-brand-secondary hover:bg-brand-secondary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
      >
        <ArrowLeft className="size-5" aria-hidden="true" />
        {header.backToCategories}
      </Link>

      <div className="flex items-start gap-4">
        {Icon && (
          <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-secondary/10 text-brand-secondary">
            <Icon className="size-6" />
          </span>
        )}
        <div className="min-w-0 space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-primary">{title}</h1>
          {category?.description && <p className="text-base text-muted-foreground">{category.description}</p>}
          {summary && (
            <p id={summaryId} className="pt-2 text-base font-semibold text-brand-primary">
              {summary}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
