import { cn } from "@/lib/utils";

export type StatusVariant = "info" | "success" | "warning" | "danger";

const VARIANT_STYLES: Record<StatusVariant, string> = {
  info: "bg-brand-neutral text-brand-primary",
  success: "bg-badge-success-bg text-brand-secondary",
  warning: "bg-brand-accent-soft text-brand-accent-fg",
  danger: "bg-badge-danger-bg text-destructive",
};

interface StatusBadgeProps {
  variant: StatusVariant;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  animate?: boolean;
}

export function StatusBadge({ variant, icon: Icon, animate = false }: StatusBadgeProps) {
  return (
    <div
      className={cn(
        "flex size-14 items-center justify-center rounded-full",
        VARIANT_STYLES[variant],
      )}
    >
      <Icon className={cn("size-7", animate && "animate-pulse")} aria-hidden="true" />
    </div>
  );
}
