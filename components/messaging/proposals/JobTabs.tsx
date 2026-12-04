import { cn } from "@/lib/utils";
import { t } from "@/infrastructure/i18n/translations";
import { JOB_TABS, type JobTab } from "@/domain/work-order/job-stage";

interface JobTabsProps {
  activeTab: JobTab;
  pendingActions: Record<JobTab, number>;
  onSelect: (tab: JobTab) => void;
}

/** Only tabs with something waiting on this person carry a number. */
export function JobTabs({ activeTab, pendingActions, onSelect }: JobTabsProps) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-brand-line [scrollbar-width:none]" role="tablist">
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
              "flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-body font-medium transition-colors sm:px-4",
              isActive
                ? "border-brand-primary text-brand-primary"
                : "border-transparent text-muted-foreground hover:text-brand-primary"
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
