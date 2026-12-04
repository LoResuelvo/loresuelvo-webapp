"use client";

import { LucideIcon } from "lucide-react";

interface RoleSelectionCardProps {
  id: string;
  selected: boolean;
  onClick: () => void;
  title: string;
  description: string;
  icon: LucideIcon;
}

export function RoleSelectionCard({
  id,
  selected,
  onClick,
  title,
  description,
  icon: Icon,
}: RoleSelectionCardProps) {
  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full flex items-center gap-4 p-5 rounded-lg border-2 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
        selected
          ? "border-brand-secondary bg-badge-success-bg/60"
          : "border-brand-line bg-white hover:border-brand-primary/30 hover:bg-brand-neutral/40"
      }`}
    >
      <Icon
        className={`h-7 w-7 shrink-0 ${selected ? "text-brand-secondary" : "text-muted-foreground"}`}
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span className="flex flex-col">
        <span className="text-subtitle font-bold text-brand-primary">{title}</span>
        <span className="text-small text-muted-foreground mt-0.5">
          {description}
        </span>
      </span>
    </button>
  );
}
