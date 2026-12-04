import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface StatisticsErrorProps {
  readonly error: string;
  readonly pending: boolean;
  readonly retryLabel: string;
  readonly onRetry: () => void;
  readonly children?: ReactNode;
}

export function StatisticsError({ error, pending, retryLabel, onRetry, children }: StatisticsErrorProps) {
  return (
    <div role="alert" className="space-y-3 rounded-xl border border-destructive/25 bg-badge-danger-bg p-4 text-sm text-badge-danger-fg">
      <p>{error}</p>
      {children}
      <Button type="button" disabled={pending} variant="outline" onClick={onRetry}>
        {retryLabel}
      </Button>
    </div>
  );
}
