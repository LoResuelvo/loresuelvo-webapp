import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { t } from "@/infrastructure/i18n/translations";
import { cn } from "@/lib/utils";

interface BackLinkProps {
  href: string;
  className?: string;
}

export default function BackLink({ href, className }: BackLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-11 items-center gap-2 text-body font-semibold text-brand-secondary underline-offset-4 focus-visible:underline focus-visible:outline-none",
        className,
      )}
    >
      <ArrowLeft
        className="size-5 transition-transform duration-200 group-hover:-translate-x-1 group-focus-visible:-translate-x-1 motion-reduce:transition-none"
        aria-hidden="true"
      />
      {t.header.back}
    </Link>
  );
}
