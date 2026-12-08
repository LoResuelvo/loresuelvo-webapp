import { cn } from "@/lib/utils";

interface CarouselDotsProps {
  currentIndex: number;
  total: number;
  onSelect: (index: number) => void;
  dotLabel: (position: number) => string;
  activeDotClass?: string;
}

export function CarouselDots({ currentIndex, total, onSelect, dotLabel, activeDotClass = "bg-brand-primary" }: CarouselDotsProps) {
  return (
    <div className="flex justify-center items-center gap-1.5 pt-1">
      {Array.from({ length: total }, (_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onSelect(index)}
          aria-label={dotLabel(index + 1)}
          className={cn(
            "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
            currentIndex === index ? cn("w-5", activeDotClass) : "w-1.5 bg-brand-neutral-strong hover:bg-brand-primary",
          )}
        />
      ))}
    </div>
  );
}
