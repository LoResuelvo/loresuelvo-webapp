"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import type { PerformanceJob, PerformanceJobs } from "@/domain/provider/performance-job";
import { formatLongDate } from "@/lib/date/date-utils";
import { t } from "@/infrastructure/i18n/translations";

const PerformanceJobsContext = createContext<PerformanceJobs>({});

export function PerformanceJobsProvider({ jobs, children }: { jobs: PerformanceJobs; children: ReactNode }) {
  return <PerformanceJobsContext.Provider value={jobs}>{children}</PerformanceJobsContext.Provider>;
}

export function usePerformanceJobs(): PerformanceJobs {
  return useContext(PerformanceJobsContext);
}

export function usePerformanceJob(workOrderId: number): PerformanceJob | undefined {
  return usePerformanceJobs()[workOrderId];
}

export function usePerformanceJobLabel() {
  const jobs = useContext(PerformanceJobsContext);
  return useCallback((workOrderId: number, fallback: string) => {
    const job = jobs[workOrderId];
    return job ? t.providerCollections.jobOn(job.client, formatLongDate(job.scheduledOn).toLowerCase()) : fallback;
  }, [jobs]);
}
