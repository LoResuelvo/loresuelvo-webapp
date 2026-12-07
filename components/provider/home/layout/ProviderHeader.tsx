"use client";

import { AuthSession } from "@/infrastructure/auth/types";
import { ROUTES } from "@/lib/routes";
import AccountMenu from "@/components/shared/AccountMenu";
import MobileNavigationMenu from "@/components/shared/MobileNavigationMenu";
import ProviderSidebar from "./ProviderSidebar";

interface ProviderHeaderProps {
  session: AuthSession | null;
  categoryName?: string;
}

export default function ProviderHeader({ session, categoryName }: ProviderHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-brand-line bg-white/85 px-4 backdrop-blur-sm md:h-16 md:justify-end md:px-8">
      <MobileNavigationMenu renderNavigation={(closeMenu) => <ProviderSidebar responsive onNavigate={closeMenu} />} />
      <AccountMenu session={session} profileHref={ROUTES.provider.profile} subtitle={categoryName} />
    </header>
  );
}
