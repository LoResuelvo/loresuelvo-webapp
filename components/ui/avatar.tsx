"use client";

import * as React from "react";
import { User } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const avatarVariants = cva(
  "rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden relative select-none",
  {
    variants: {
      size: {
        xs: "w-9 h-9",
        sm: "w-10 h-10",
        md: "w-12 h-12",
        lg: "w-16 h-16",
        xl: "w-20 h-20",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const iconSizeMap: Record<string, string> = {
  xs: "w-4 h-4",
  sm: "w-5 h-5",
  md: "w-6 h-6",
  lg: "w-8 h-8",
  xl: "w-10 h-10",
};

// Tonos de la paleta de marca para el fallback; el color se elige de forma
// determinística por nombre para que una persona siempre tenga el mismo.
const fallbackTones = [
  "bg-brand-primary text-white",
  "bg-brand-secondary text-white",
  "bg-brand-accent text-brand-primary",
  "bg-brand-neutral-strong text-brand-primary",
] as const;

export function getAvatarTone(seed: string): string {
  let hash = 0;
  for (const char of seed.trim().toLowerCase()) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return fallbackTones[hash % fallbackTones.length];
}

const textSizeMap: Record<string, string> = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
  xl: "text-xl",
};

export interface AvatarProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof avatarVariants> {
  src?: string | null;
  alt: string;
  /** Nombre de la persona; define el color del fallback. */
  name?: string;
  initials?: string;
  imgTestId?: string;
  fallbackTestId?: string;
}

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, name, size = "md", initials, imgTestId, fallbackTestId, ...props }, ref) => {
    const sizeKey = size ?? "md";
    const tone = getAvatarTone(name || initials || alt);
    const [failedSrc, setFailedSrc] = React.useState<string | undefined>();
    const displaySrc = src && failedSrc !== src ? src : undefined;
    const handleImageRef = React.useCallback(
      (image: HTMLImageElement | null) => {
        if (image?.complete && image.naturalWidth === 0 && displaySrc) {
          setFailedSrc(displaySrc);
        }
      },
      [displaySrc],
    );

    return (
      <div
        ref={ref}
        className={cn(avatarVariants({ size }), tone, className)}
        {...props}
      >
        {displaySrc ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={displaySrc}
            src={displaySrc}
            alt={alt}
            className="w-full h-full object-cover"
            data-testid={imgTestId}
            ref={handleImageRef}
            onError={() => setFailedSrc(displaySrc)}
          />
        ) : initials ? (
          <span
            role={alt ? "img" : undefined}
            aria-label={alt}
            className={cn("font-semibold leading-none tracking-wide", textSizeMap[sizeKey])}
            data-testid={fallbackTestId}
          >
            {initials}
          </span>
        ) : (
          <User
            role="img"
            aria-label={alt}
            className={cn("opacity-80", iconSizeMap[sizeKey])}
            strokeWidth={1.75}
            data-testid={fallbackTestId}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = "Avatar";

export { Avatar, avatarVariants };
