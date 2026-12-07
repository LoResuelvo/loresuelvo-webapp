"use client";

import { ChevronLeft } from "lucide-react";
import { t } from "@/infrastructure/i18n/translations";
import { cn } from "@/lib/utils";

export interface AiChatHeaderProps {
  title: string;
  onBack?: () => void;
  className?: string;
}

export function AiChatHeader({ title, onBack, className }: AiChatHeaderProps) {
  return (
    <div className={cn("border-b border-border bg-white flex-shrink-0", className)}>
      <div className="h-16 flex items-center px-4 md:px-6 gap-3 md:gap-4">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-brand-primary transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
            aria-label={t.aiDiagnosis.backToList}
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
        <h2 className="min-w-0 flex-1 truncate text-base font-semibold text-brand-primary">{title}</h2>
      </div>
    </div>
  );
}
