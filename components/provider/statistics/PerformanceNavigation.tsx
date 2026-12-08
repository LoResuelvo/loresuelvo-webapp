import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";

export function PerformanceNavigation({ active }: { active: "activity" | "collections" | "reputation" | "conversion" }) {
  const tabs = [
    { key: "activity", href: ROUTES.provider.activity, label: t.providerActivity.activity },
    { key: "collections", href: ROUTES.provider.collections, label: t.providerCollections.collections },
    { key: "reputation", href: ROUTES.provider.reputation, label: t.providerReputation.reputation },
    { key: "conversion", href: ROUTES.provider.conversion, label: t.providerConversion.conversion },
  ] as const;

  return (
    <nav aria-label={t.providerActivity.title} className="-mx-1 overflow-x-auto">
      <ul className="mx-1 flex min-w-max gap-1 border-b border-brand-line">
        {tabs.map(({ key, href, label }) => (
          <li key={key}>
            <Link
              href={href}
              aria-current={active === key ? "page" : undefined}
              className={`-mb-px inline-block border-b-2 px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand-secondary ${
                active === key
                  ? "border-brand-primary text-brand-primary"
                  : "border-transparent text-muted-foreground hover:border-brand-line hover:text-brand-primary"
              }`}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
