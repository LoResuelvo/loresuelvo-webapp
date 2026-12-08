"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Bot, Home, MessageSquare, Briefcase, MessageSquareWarning } from "lucide-react";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import BrandLogo from "@/components/shared/BrandLogo";
import SidebarNavLink, { isSidebarRouteActive } from "@/components/shared/SidebarNavLink";

interface SidebarProps {
  responsive?: boolean;
  onNavigate?: () => void;
}

const consumerNavigationItems = [
  { label: t.sidebar.home, href: ROUTES.consumer.home, icon: Home },
  { label: t.sidebar.messages, href: ROUTES.consumer.messages, icon: MessageSquare },
  { label: t.sidebar.aiChat, href: ROUTES.consumer.aiMessages, icon: Bot },
  { label: t.sidebar.services, href: ROUTES.consumer.services, icon: Briefcase },
  { label: t.sidebar.claims, href: ROUTES.consumer.claims, icon: MessageSquareWarning },
];

export default function Sidebar({ responsive = false, onNavigate }: SidebarProps = {}) {
  const pathname = usePathname();

  return (
    <aside
      className={`${responsive ? "flex w-full md:w-56 xl:w-[260px] md:shrink-0 md:h-screen md:sticky" : "hidden md:flex md:w-56 xl:w-[260px] md:shrink-0 md:h-screen md:sticky"} bg-brand-sidebar border-r border-brand-line flex-col top-0`}
    >
      <div className="px-6 h-14 md:h-16 flex items-center">
        <Link
          onClick={onNavigate}
          href={ROUTES.home}
          aria-label={t.header.brandHomeLink}
          className="flex items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <BrandLogo size="md" priority />
        </Link>
      </div>

      <nav
        aria-label={t.sidebar.navConsumer}
        className={`flex-1 px-3 flex ${responsive ? "flex-row flex-wrap md:flex-col" : "flex-col"} gap-1 mt-2`}
      >
        {consumerNavigationItems.map((item) => (
          <SidebarNavLink
            key={item.href}
            href={item.href}
            label={item.label}
            icon={item.icon}
            isActive={isSidebarRouteActive(pathname, item.href)}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
    </aside>
  );
}
