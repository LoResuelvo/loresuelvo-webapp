import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { Container } from "@/components/shared/Container";
import { AppUser } from "@/infrastructure/auth/types";
import { t } from "@/infrastructure/i18n/translations";
import { Avatar } from "@/components/ui/avatar";
import BrandLogo from "@/components/shared/BrandLogo";

interface HeaderProps {
  user?: AppUser | null;
}

export default function Header({ user }: HeaderProps) {
  const userInitials = `${user?.firstName?.charAt(0) ?? ""}${user?.lastName?.charAt(0) ?? ""}`.toUpperCase();
  const fullName = user ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() : "";

  return (
    <header className="relative z-50 flex h-16 w-full items-center border-b border-transparent bg-transparent">
      <Container className="flex items-center justify-between">
        <h1 className="flex items-center">
          <Link
            href={ROUTES.home}
            className="flex items-center rounded-md transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <BrandLogo size="md" priority wordmarkClassName="text-lg sm:text-title" />
          </Link>
        </h1>
        <nav className="flex items-center">
          {user ? (
            <div className="flex items-center gap-2 sm:gap-4">
              <Avatar
                src={user.profilePhotoUrl}
                alt={t.onboarding.photoUpload.label}
                name={fullName}
                size="xs"
                initials={userInitials}
                imgTestId="header-profile-photo"
              />
              <span className="text-body font-medium text-brand-primary">
                {t.header.greeting}{user.firstName}
              </span>
              <a
                href={ROUTES.auth.logout}
                className="whitespace-nowrap rounded-md px-4 py-2 text-small font-semibold text-brand-primary transition-colors hover:bg-brand-primary/5 sm:text-body"
              >
                {t.header.logout}
              </a>
            </div>
          ) : (
            <div className="flex items-center gap-2 sm:gap-3">
              <a
                href={ROUTES.auth.login}
                className="whitespace-nowrap rounded-md px-3 py-2 text-small font-semibold text-brand-primary transition-colors hover:bg-brand-primary/5 sm:px-4 sm:text-body"
              >
                {t.header.login}
              </a>
              <a
                href={ROUTES.auth.signup}
                className="whitespace-nowrap rounded-md bg-brand-primary px-3 py-2 text-small font-semibold text-white transition-colors hover:bg-brand-primary/90 sm:px-5 sm:text-body"
              >
                {t.header.signup}
              </a>
            </div>
          )}
        </nav>
      </Container>
    </header>
  );
}
