"use client";

import { AuthSession } from "@/infrastructure/auth/types";
import { ROUTES } from "@/lib/routes";
import AccountMenu from "@/components/shared/AccountMenu";

interface ProviderHeaderProps {
  session: AuthSession | null;
  categoryName?: string;
}

export default function ProviderHeader({ session, categoryName }: ProviderHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-end gap-4 border-b border-brand-line bg-white/85 px-4 backdrop-blur-sm md:h-16 md:px-8">
      <AccountMenu session={session} profileHref={ROUTES.provider.profile} subtitle={categoryName} />
    </header>
  );
}
