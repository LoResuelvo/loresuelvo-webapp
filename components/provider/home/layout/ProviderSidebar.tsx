"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, BriefcaseBusiness, Home, MessageSquare, MessageSquareWarning } from "lucide-react";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import BrandLogo from "@/components/shared/BrandLogo";
import SidebarNavLink, { isSidebarRouteActive } from "@/components/shared/SidebarNavLink";

const PERFORMANCE_SECTION = "/prestador/mi-desempeno";

const providerNavigationItems = [
  { label: t.sidebar.home, href: ROUTES.provider.home, activePrefix: ROUTES.provider.home, icon: Home },
  { label: t.sidebar.messages, href: ROUTES.provider.messages, activePrefix: ROUTES.provider.messages, icon: MessageSquare },
  { label: t.sidebar.jobs, href: ROUTES.provider.jobs, activePrefix: ROUTES.provider.jobs, icon: BriefcaseBusiness },
  { label: t.sidebar.performance, href: ROUTES.provider.activity, activePrefix: PERFORMANCE_SECTION, icon: BarChart3 },
  { label: t.sidebar.claims, href: ROUTES.provider.claims, activePrefix: ROUTES.provider.claims, icon: MessageSquareWarning },
];

interface ProviderSidebarProps {
  responsive?: boolean;
  onNavigate?: () => void;
}

export default function ProviderSidebar({ responsive = false, onNavigate }: ProviderSidebarProps = {}) {
  const pathname = usePathname();

  return (
    <aside
      aria-label={t.providerHome.sidebar.ariaLabel}
      className={`${responsive ? "flex w-full md:w-56 xl:w-[260px] md:shrink-0 md:h-screen md:sticky" : "hidden md:flex md:w-56 xl:w-[260px] md:shrink-0 md:h-screen md:sticky"} bg-brand-sidebar border-r border-brand-line flex-col top-0`}
    >
      <div className="px-6 h-14 md:h-16 flex items-center">
        <Link onClick={onNavigate} href={ROUTES.home} aria-label={t.header.brandHomeLink} className="flex items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
          <BrandLogo size="md" priority />
        </Link>
      </div>

      <nav
        aria-label={t.providerHome.sidebar.navLabel}
        className={`flex-1 px-3 pb-3 flex ${responsive ? "flex-row flex-wrap md:flex-col" : "flex-col"} gap-1 mt-2`}
      >
        {providerNavigationItems.map((item) => (
          <SidebarNavLink
            key={item.label}
            href={item.href}
            label={item.label}
            icon={item.icon}
            isActive={isSidebarRouteActive(pathname, item.activePrefix)}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
    </aside>
  );
}
