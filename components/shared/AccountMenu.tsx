"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import type { AuthSession } from "@/infrastructure/auth/types";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import { Avatar } from "@/components/ui/avatar";

interface AccountMenuProps {
  session: AuthSession | null;
  profileHref: string;
  subtitle?: string;
}

function getUserInitials(firstName?: string, lastName?: string): string {
  return `${firstName?.charAt(0) ?? ""}${lastName?.charAt(0) ?? ""}`.toUpperCase();
}

export default function AccountMenu({ session, profileHref, subtitle }: AccountMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const user = session?.user;
  const fullName = user ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() : "";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 select-none transition-colors hover:bg-brand-neutral focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={t.header.accountMenu}
      >
        <Avatar
          src={user?.profilePhotoUrl}
          alt={t.onboarding.photoUpload.label}
          name={fullName}
          size="xs"
          initials={getUserInitials(user?.firstName, user?.lastName)}
          imgTestId="header-profile-photo"
        />
        {user?.firstName && (
          <span className="hidden max-w-[10rem] truncate text-body font-semibold text-brand-primary sm:inline">
            {user.firstName}
          </span>
        )}
        <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-56 rounded-lg border border-brand-line bg-white py-1 shadow-lg animate-in fade-in slide-in-from-top-1 duration-100">
          {user && (
            <div className="border-b border-brand-line px-4 py-2.5">
              <p className="truncate text-body font-bold text-brand-primary">{fullName}</p>
              {subtitle && (
                <p className="truncate text-small font-medium text-brand-secondary">{subtitle}</p>
              )}
              <p className="truncate text-small text-muted-foreground">{user.email}</p>
            </div>
          )}
          <div className="py-1">
            <Link
              href={profileHref}
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-body font-medium text-brand-primary transition-colors hover:bg-brand-neutral"
            >
              <UserRound className="h-4 w-4" aria-hidden="true" />
              <span>{t.header.profile}</span>
            </Link>
            <a
              href={ROUTES.auth.logout}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-body font-medium text-badge-danger-fg transition-colors hover:bg-badge-danger-bg"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{t.header.logout}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
