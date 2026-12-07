"use client";

import { AuthSession } from "@/infrastructure/auth/types";
import { ROUTES } from "@/lib/routes";
import Sidebar from "@/components/consumer/Sidebar";
import AccountMenu from "@/components/shared/AccountMenu";
import MobileNavigationMenu from "@/components/shared/MobileNavigationMenu";

interface ConsumerHeaderProps {
  session: AuthSession | null;
}

export default function ConsumerHeader({ session }: ConsumerHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-brand-line bg-white/85 px-4 backdrop-blur-sm md:h-16 md:justify-end md:px-8">
      <MobileNavigationMenu renderNavigation={(closeMenu) => <Sidebar responsive onNavigate={closeMenu} />} />
      <AccountMenu session={session} profileHref={ROUTES.consumer.profile} />
    </header>
  );
}
