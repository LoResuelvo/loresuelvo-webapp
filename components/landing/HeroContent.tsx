import { BadgeCheck } from "lucide-react";
import { t } from "@/infrastructure/i18n/translations";

import { cn } from "@/lib/utils";

interface HeroContentProps {
  className?: string;
}

export default function HeroContent({ className }: HeroContentProps) {
  return (
    <div className={cn("flex flex-col items-center text-center space-y-4 sm:space-y-6 pt-2 sm:pt-6 pb-2 relative z-10", className)}>
      <div className="inline-flex items-center gap-1.5 rounded-full bg-badge-success-bg px-3 py-1 text-small font-semibold text-badge-success-fg">
        <BadgeCheck size={16} strokeWidth={1.75} aria-hidden="true" />
        {t.home.hero.badge}
      </div>
      <h2 className="font-heading text-3xl sm:text-5xl md:text-6xl font-extrabold text-brand-primary leading-[1.08] tracking-tight">
        {t.home.hero.title}
      </h2>
      <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
        {t.home.hero.subtitle}
      </p>
    </div>
  );
}
