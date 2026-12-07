import { Star } from "lucide-react";

interface RatingStarsProps {
  rating?: number;
  maxStars?: number;
  starClassName?: string;
}

export function RatingStars({ rating, maxStars = 5, starClassName = "w-3.5 h-3.5" }: RatingStarsProps) {
  return (
    <div className="flex items-center gap-0.5" aria-hidden="true">
      {[...Array(maxStars)].map((_, i) => (
        <Star
          key={i}
          className={`${starClassName} fill-current ${
            rating && i < Math.floor(rating)
              ? "text-brand-accent"
              : "text-brand-neutral-strong"
          }`}
        />
      ))}
    </div>
  );
}
