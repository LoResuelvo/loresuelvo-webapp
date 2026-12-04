import Image from "next/image";
import { cn } from "@/lib/utils";
import { t } from "@/infrastructure/i18n/translations";

const LOGO_MARK_SRC = "/brand/logo-mark.png";
const LOGO_MARK_RATIO = 380 / 340;

const markHeights = {
  sm: 24,
  md: 32,
  lg: 44,
} as const;

const wordmarkSizes = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-title",
} as const;

export type BrandLogoSize = keyof typeof markHeights;

interface BrandLogoProps {
  size?: BrandLogoSize;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
  priority?: boolean;
}

export default function BrandLogo({
  size = "md",
  showWordmark = true,
  className,
  wordmarkClassName,
  priority = false,
}: BrandLogoProps) {
  const height = markHeights[size];
  const width = Math.round(height * LOGO_MARK_RATIO);

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Image
        src={LOGO_MARK_SRC}
        alt={showWordmark ? "" : t.header.brandName}
        aria-hidden={showWordmark ? true : undefined}
        width={width}
        height={height}
        priority={priority}
        className="shrink-0 select-none"
        data-testid="brand-logo-mark"
      />
      {showWordmark && (
        <span
          className={cn(
            "font-heading font-extrabold leading-none tracking-tight text-brand-primary",
            wordmarkSizes[size],
            wordmarkClassName,
          )}
        >
          {t.header.brandName}
        </span>
      )}
    </span>
  );
}
