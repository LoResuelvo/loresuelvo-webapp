import type { AuthSession } from "@/infrastructure/auth/types";
import { PerformancePage } from "./PerformancePage";

interface PerformanceLoadingProps {
  readonly session: AuthSession | null;
  readonly active: "activity" | "collections" | "reputation" | "conversion";
  readonly message: string;
}

export function PerformanceLoading({ session, active, message }: PerformanceLoadingProps) {
  return (
    <PerformancePage session={session} active={active}>
      <div data-testid="performance-loading" aria-busy="true" className="animate-pulse space-y-6">
        <p role="status" className="sr-only">{message}</p>
        <div className="h-12 w-full max-w-xl rounded-lg bg-brand-neutral-strong" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {["first", "second", "third", "fourth"].map((card) => (
            <div key={card} className="space-y-3 rounded-lg border border-border bg-white p-5">
              <div className="h-4 w-24 rounded bg-brand-neutral-strong" />
              <div className="h-8 w-16 rounded bg-brand-neutral-strong" />
            </div>
          ))}
        </div>
        <div className="space-y-4 rounded-lg border border-border bg-white p-6">
          <div className="h-5 w-40 rounded bg-brand-neutral-strong" />
          <div className="h-40 rounded bg-brand-neutral-strong" />
        </div>
      </div>
    </PerformancePage>
  );
}
