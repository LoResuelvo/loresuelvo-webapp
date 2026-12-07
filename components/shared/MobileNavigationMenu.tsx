"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import BrandLogo from "@/components/shared/BrandLogo";

interface MobileNavigationMenuProps {
  renderNavigation: (closeMenu: () => void) => ReactNode;
}

export default function MobileNavigationMenu({ renderNavigation }: MobileNavigationMenuProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <div className="flex items-center gap-1 md:hidden">
      <Button
        ref={menuButtonRef}
        variant="ghost"
        size="icon"
        className="size-11"
        aria-label={t.header.navigationMenu}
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
      <Modal
        open={isMenuOpen}
        onClose={closeMenu}
        title={t.header.navigationMenuTitle}
        closeLabel={t.header.closeNavigationMenu}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          menuButtonRef.current?.focus();
        }}
      >
        {renderNavigation(closeMenu)}
      </Modal>
    </div>
  );
}
