import { Info } from "lucide-react";
import { t } from "@/infrastructure/i18n/translations";

interface StatisticsInfoTipProps {
  /** Id of the tooltip text, so the related control can reference it with aria-describedby. */
  readonly id: string;
  readonly text: string;
  readonly label?: string;
  readonly align?: "start" | "end";
}

/** Small ⓘ trigger that reveals a short explanation on hover or keyboard focus. */
export function StatisticsInfoTip({ id, text, label = t.providerActivity.moreInfo, align = "start" }: StatisticsInfoTipProps) {
  return (
    <span className="group relative inline-flex align-middle">
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        className="inline-flex size-5 items-center justify-center rounded-full text-muted-foreground hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-secondary"
      >
        <Info aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
      </button>
      <span
        role="tooltip"
        id={id}
        className={`pointer-events-none absolute top-full z-30 mt-1 hidden w-64 max-w-[calc(100vw-2rem)] rounded-md bg-brand-primary px-3 py-2 text-left text-xs font-normal normal-case leading-snug tracking-normal text-white shadow-md group-focus-within:block group-hover:block ${
          align === "end" ? "right-0" : "left-0"
        }`}
      >
        {text}
      </span>
    </span>
  );
}
