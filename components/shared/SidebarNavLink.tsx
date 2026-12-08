import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarNavLinkProps {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: boolean;
  onNavigate?: () => void;
}

export function isSidebarRouteActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function SidebarNavLink({
  href,
  label,
  icon: Icon,
  isActive,
  onNavigate,
}: SidebarNavLinkProps) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "relative flex items-center gap-3 rounded-md px-4 py-2.5 text-body-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        isActive
          ? "bg-brand-nav-active font-semibold text-brand-secondary before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-full before:bg-brand-secondary"
          : "font-medium text-muted-foreground hover:bg-brand-neutral hover:text-brand-primary",
      )}
    >
      <Icon
        className={cn("h-5 w-5", isActive ? "text-brand-secondary" : "text-muted-foreground")}
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span>{label}</span>
    </Link>
  );
}
