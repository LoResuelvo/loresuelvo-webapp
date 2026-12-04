import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import { cn } from "@/lib/utils";

interface CategoryHeaderProps {
  categoryName: string | null;
  className?: string;
}

export default function CategoryHeader({ categoryName, className }: CategoryHeaderProps) {
  const { header } = t.consumerSearch;
  const title = categoryName ? header.titleForCategory(categoryName) : header.title;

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

      <h2 className="text-3xl font-extrabold tracking-tight text-brand-primary">{title}</h2>
    </div>
  );
}
