"use client";

import { AuthSession } from "@/infrastructure/auth/types";
import { Menu } from "lucide-react";
import Link from "next/link";
import { useState, useRef } from "react";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import Sidebar from "@/components/consumer/Sidebar";
import AccountMenu from "@/components/shared/AccountMenu";
import BrandLogo from "@/components/shared/BrandLogo";

interface ConsumerHeaderProps {
  session: AuthSession | null;
}

export default function ConsumerHeader({ session }: ConsumerHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-brand-line bg-white/85 px-4 backdrop-blur-sm md:h-16 md:justify-end md:px-8">
      <div className="flex items-center gap-1 md:hidden">
        <Button
          ref={menuButtonRef}
          variant="ghost"
          size="icon"
          className="size-11"
          aria-label={t.consumerShell.menu}
          aria-haspopup="dialog"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
        >
          <Menu aria-hidden="true" />
        </Button>
        <Link
          href={ROUTES.home}
          aria-label={t.header.brandHomeLink}
          className="flex items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <BrandLogo size="sm" />
        </Link>
      </div>
      <Modal
        open={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        title={t.consumerShell.menuTitle}
        closeLabel={t.consumerShell.closeMenu}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          menuButtonRef.current?.focus();
        }}
      >
        <Sidebar responsive onNavigate={() => setIsMenuOpen(false)} />
      </Modal>
      <AccountMenu session={session} profileHref={ROUTES.consumer.profile} />
    </header>
  );
}
