import { Check } from "lucide-react";
import { t } from "@/infrastructure/i18n/translations";
import { cn } from "@/lib/utils";
import {
  buildHiringProgress,
  type HiringProgressItem,
  type HiringProgressPosition,
} from "@/lib/proposals/hiring-progress";

export interface HiringProgressStepsProps {
  position: HiringProgressPosition;
  className?: string;
}

function StepMarker({ item }: { item: HiringProgressItem }) {
  if (item.state === "done") {
    return (
      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-brand-secondary text-white" aria-hidden="true">
        <Check className="h-2.5 w-2.5" strokeWidth={3} />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "h-3.5 w-3.5 rounded-full border-2",
        item.state === "current" ? "border-brand-accent bg-brand-accent" : "border-border bg-white",
      )}
    />
  );
}

/** Compact "Solicitud → Propuesta → Seña → Trabajo → Saldo → Reseña" line. */
export function HiringProgressSteps({ position, className }: HiringProgressStepsProps) {
  const items = buildHiringProgress(position);
  const labels = t.workOrderDetail.hiringProgress.steps;

  return (
    <ol
      aria-label={t.workOrderDetail.hiringProgress.label}
      data-testid="hiring-progress-steps"
      className={cn("flex w-full items-start", className)}
    >
      {items.map((item, index) => (
        <li
          key={item.step}
          aria-current={item.state === "current" ? "step" : undefined}
          className="relative flex min-w-0 flex-1 flex-col items-center gap-1"
        >
          {index > 0 && (
            <span
              aria-hidden="true"
              className={cn(
                "absolute right-1/2 top-[6px] h-0.5 w-full",
                item.state === "upcoming" ? "bg-brand-neutral-strong" : "bg-brand-secondary/60",
              )}
            />
          )}
          <span className="relative z-10">
            <StepMarker item={item} />
          </span>
          <span
            className={cn(
              "w-full truncate text-center text-[11px] leading-tight",
              item.state === "current" && "font-semibold text-brand-accent-fg",
              item.state === "done" && "text-muted-foreground",
              item.state === "upcoming" && "text-muted-foreground/70",
            )}
          >
            {labels[item.step]}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default HiringProgressSteps;
