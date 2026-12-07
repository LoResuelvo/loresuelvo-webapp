import type { WorkOrderStatus } from "./types";

/**
 * Where an accepted job stands from the point of view of the people involved:
 * still ahead, due to be reported as done, waiting for the balance, or settled.
 */
export type JobStage = "upcoming" | "to_report" | "awaiting_payment" | "paid";

export function jobStage(status: WorkOrderStatus, scheduledOn: string, now: Date): JobStage {
  if (status === "paid") return "paid";
  if (status === "awaiting_payment") return "awaiting_payment";
  return isDue(scheduledOn, now) ? "to_report" : "upcoming";
}

/**
 * The four moments of a job: proposals still waiting for an answer, confirmed
 * jobs ahead, jobs done but not settled, and everything already closed.
 */
export type JobTab = "proposals" | "agenda" | "to_close" | "history";

export const JOB_TABS: readonly JobTab[] = ["proposals", "agenda", "to_close", "history"];

export function jobTabFrom(value: unknown): JobTab | undefined {
  return JOB_TABS.find((tab) => tab === value);
}

export type ProposalStatus = "pending" | "accepted" | "rejected";

export function jobTab(
  proposalStatus: ProposalStatus,
  stage: JobStage | null,
  scheduledOn: string,
  now: Date,
): JobTab {
  if (proposalStatus === "pending") return "proposals";
  if (proposalStatus === "rejected") return "history";
  switch (stage) {
    case "paid":
      return "history";
    case "awaiting_payment":
    case "to_report":
      return "to_close";
    case "upcoming":
      return "agenda";
    default:
      // Without the work order we only know the date.
      return isDue(scheduledOn, now) ? "to_close" : "agenda";
  }
}

/** True when the job is waiting for something only this person can do. */
export function awaitsMyAction(
  proposalStatus: ProposalStatus,
  stage: JobStage | null,
  isProvider: boolean,
): boolean {
  if (proposalStatus === "pending") return !isProvider;
  if (proposalStatus !== "accepted") return false;
  return isProvider ? stage === "to_report" : stage === "awaiting_payment";
}

export type AgendaGroup = "today" | "tomorrow" | "this_week" | "later";

export const AGENDA_GROUPS: readonly AgendaGroup[] = ["today", "tomorrow", "this_week", "later"];

/** Calendar-day distance in the user's time zone, so "today" ends at midnight. */
export function agendaGroup(scheduledOn: string, now: Date): AgendaGroup {
  const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((startOfDay(new Date(scheduledOn)) - startOfDay(now)) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  if (days < 7) return "this_week";
  return "later";
}

function isDue(scheduledOn: string, now: Date): boolean {
  return new Date(scheduledOn).getTime() <= now.getTime();
}
