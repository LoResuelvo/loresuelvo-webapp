import { Star } from "lucide-react";

/** Decorative mustard stars; the numeric rating next to them carries the information. */
export function ReputationStars({ rating, size = "sm" }: { readonly rating: number | null; readonly size?: "sm" | "lg" }) {
  const filled = rating === null ? 0 : Math.round(rating);
  const iconSize = size === "lg" ? "size-5" : "size-3.5";
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map(position => (
        <Star
          key={position}
          strokeWidth={1.5}
          className={`${iconSize} ${position <= filled ? "fill-brand-accent text-brand-accent" : "fill-brand-neutral text-brand-neutral-strong"}`}
        />
      ))}
    </span>
  );
}
