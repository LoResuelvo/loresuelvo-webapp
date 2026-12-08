import { ChevronLeft, ChevronRight } from "lucide-react";

interface CarouselControlsProps {
  currentIndex: number;
  total: number;
  prevLabel: string;
  nextLabel: string;
  onPrev: () => void;
  onNext: () => void;
}

const buttonClassName =
  "size-10 rounded-full border border-border bg-white flex items-center justify-center text-muted-foreground hover:bg-muted/60 hover:text-brand-primary transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary cursor-pointer";

export function CarouselControls({ currentIndex, total, prevLabel, nextLabel, onPrev, onNext }: CarouselControlsProps) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" onClick={onPrev} className={buttonClassName} aria-label={prevLabel}>
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>
      <span className="min-w-[34px] px-1 text-center text-small font-semibold tabular-nums text-muted-foreground">
        {currentIndex + 1}/{total}
      </span>
      <button type="button" onClick={onNext} className={buttonClassName} aria-label={nextLabel}>
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
