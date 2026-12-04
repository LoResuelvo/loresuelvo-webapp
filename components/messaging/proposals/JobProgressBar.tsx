import { cn } from "@/lib/utils";
import { t } from "@/infrastructure/i18n/translations";
import { buildHiringProgress, type HiringProgressPosition } from "@/lib/proposals/hiring-progress";

/**
 * The hiring line of the order detail (Solicitud → … → Reseña) reduced to six
 * segments, so every row shows how far the job went.
 */
export function JobProgressBar({ position }: { position: HiringProgressPosition }) {
  const items = buildHiringProgress(position);
  const currentIndex = items.findIndex((item) => item.state === "current");
  const label =
    currentIndex === -1
      ? t.serviceProposals.jobs.progressDone
      : t.serviceProposals.jobs.progress(
          currentIndex + 1,
          items.length,
          t.workOrderDetail.hiringProgress.steps[items[currentIndex].step]
        );

  return (
    <span role="img" aria-label={label} title={label} data-testid="job-progress" className="flex shrink-0 gap-0.5">
      {items.map((item) => (
        <span
          key={item.step}
          className={cn(
            "h-1.5 w-3.5 rounded-full",
            item.state === "done" && "bg-brand-secondary",
            item.state === "current" && "bg-brand-accent",
            item.state === "upcoming" && "bg-brand-neutral-strong"
          )}
        />
      ))}
    </span>
  );
}
