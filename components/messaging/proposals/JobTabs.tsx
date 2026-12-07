import { cn } from "@/lib/utils";
import { t } from "@/infrastructure/i18n/translations";
import { JOB_TABS, type JobTab } from "@/domain/work-order/job-stage";

interface JobTabsProps {
  activeTab: JobTab | null;
  pendingActions: Record<JobTab, number>;
  onSelect: (tab: JobTab) => void;
}

/** Only tabs with something waiting on this person carry a number. */
export function JobTabs({ activeTab, pendingActions, onSelect }: JobTabsProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-1 sm:border-b sm:border-brand-line" role="tablist">
      {JOB_TABS.map((tab) => {
        const isActive = activeTab === tab;
        const pending = pendingActions[tab];
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(tab)}
            className={cn(
              "flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-3 text-body font-medium transition-colors sm:shrink-0 sm:rounded-none sm:border-0 sm:border-b-2 sm:px-4",
              isActive
                ? "border-brand-primary bg-brand-primary text-white sm:bg-transparent sm:text-brand-primary"
                : "border-brand-line bg-white text-muted-foreground hover:text-brand-primary sm:border-transparent sm:bg-transparent"
            )}
          >
            {t.serviceProposals.jobs.tabs[tab]}
            {pending > 0 && (
              <span
                data-testid={`tab-pending-${tab}`}
                title={t.serviceProposals.jobs.pendingActions(pending)}
                className="flex min-w-5 items-center justify-center rounded-full bg-brand-accent px-1.5 text-caption font-semibold tabular-nums text-brand-primary"
              >
                {pending}
                <span className="sr-only">, {t.serviceProposals.jobs.pendingActions(pending)}</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
