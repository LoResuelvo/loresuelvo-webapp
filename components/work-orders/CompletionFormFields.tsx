"use client";

import React from "react";
import { t } from "@/infrastructure/i18n/translations";

export interface CompletionFormFieldsProps {
  description: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function CompletionFormFields({
  description,
  onChange,
  disabled = false,
}: CompletionFormFieldsProps) {
  return (
    <div className="space-y-2">
      <label
        htmlFor="completion-description"
        className="text-sm font-semibold text-foreground"
      >
        {t.workOrderCompletion.descriptionLabel}
        <span className="text-destructive ml-1">*</span>
      </label>
      <textarea
        id="completion-description"
        value={description}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.workOrderCompletion.descriptionPlaceholder}
        disabled={disabled}
        rows={4}
        className="w-full px-3.5 py-2.5 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary text-sm text-foreground placeholder:text-muted-foreground/70 transition-all resize-none disabled:bg-muted/60 disabled:opacity-70"
      />
    </div>
  );
}
