export interface PerformanceJob {
  readonly client: string;
  readonly clientId: number;
  readonly clientFirstName: string;
  readonly conversationId: number;
  readonly description: string;
  readonly scheduledOn: string;
}

export type PerformanceJobs = Readonly<Record<number, PerformanceJob>>;

export function jobsWithClient(jobs: PerformanceJobs, clientId: number): number {
  return Object.values(jobs).filter((job) => job.clientId === clientId).length;
}
