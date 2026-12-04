import type { ServiceProposalSummary } from "@/domain/messaging/types";
import {
  AGENDA_GROUPS,
  agendaGroup,
  awaitsMyAction,
  jobTab,
  JOB_TABS,
  type AgendaGroup,
  type JobStage,
  type JobTab,
} from "@/domain/work-order/job-stage";

export interface JobEntry {
  readonly proposal: ServiceProposalSummary;
  readonly stage: JobStage | null;
  readonly hasOpenClaim: boolean;
}

/** A titled block inside a tab: a day range, a closing step, or a month. */
export type JobSectionKey =
  | { kind: "agenda"; group: AgendaGroup }
  | { kind: "closing"; stage: "to_report" | "awaiting_payment" }
  | { kind: "month"; year: number; month: number }
  | { kind: "proposals" };

export interface JobSection {
  readonly id: string;
  readonly key: JobSectionKey;
  readonly entries: JobEntry[];
}

export interface JobBoard {
  readonly sectionsByTab: Record<JobTab, JobSection[]>;
  readonly countByTab: Record<JobTab, number>;
  readonly pendingActionsByTab: Record<JobTab, number>;
}

const time = (entry: JobEntry) => new Date(entry.proposal.scheduledOn).getTime();

function sectionsFor(tab: JobTab, entries: JobEntry[], now: Date): JobSection[] {
  switch (tab) {
    case "proposals":
      return entries.length === 0
        ? []
        : [{
            id: "proposals",
            key: { kind: "proposals" },
            entries: [...entries].sort(
              (a, b) => new Date(b.proposal.createdOn).getTime() - new Date(a.proposal.createdOn).getTime()
            ),
          }];
    case "agenda": {
      const ordered = [...entries].sort((a, b) => time(a) - time(b));
      return AGENDA_GROUPS.map((group) => ({
        id: `agenda-${group}`,
        key: { kind: "agenda" as const, group },
        entries: ordered.filter((entry) => agendaGroup(entry.proposal.scheduledOn, now) === group),
      })).filter((section) => section.entries.length > 0);
    }
    case "to_close": {
      // The oldest pending job first: it is the one that waited the longest.
      const ordered = [...entries].sort((a, b) => time(a) - time(b));
      const awaitingPayment = ordered.filter((entry) => entry.stage === "awaiting_payment");
      const toReport = ordered.filter((entry) => entry.stage !== "awaiting_payment");
      return [
        { id: "closing-to_report", key: { kind: "closing" as const, stage: "to_report" as const }, entries: toReport },
        { id: "closing-awaiting_payment", key: { kind: "closing" as const, stage: "awaiting_payment" as const }, entries: awaitingPayment },
      ].filter((section) => section.entries.length > 0);
    }
    case "history": {
      const sections: JobSection[] = [];
      for (const entry of [...entries].sort((a, b) => time(b) - time(a))) {
        const date = new Date(entry.proposal.scheduledOn);
        const id = `month-${date.getFullYear()}-${date.getMonth()}`;
        const last = sections.at(-1);
        if (last?.id === id) last.entries.push(entry);
        else sections.push({ id, key: { kind: "month", year: date.getFullYear(), month: date.getMonth() }, entries: [entry] });
      }
      return sections;
    }
  }
}

/** Sorts every proposal into its tab and the blocks shown inside it. */
export function buildJobBoard(entries: readonly JobEntry[], isProvider: boolean, now: Date): JobBoard {
  const byTab = Object.fromEntries(JOB_TABS.map((tab) => [tab, [] as JobEntry[]])) as Record<JobTab, JobEntry[]>;
  for (const entry of entries) {
    byTab[jobTab(entry.proposal.status, entry.stage, entry.proposal.scheduledOn, now)].push(entry);
  }
  const perTab = <T,>(compute: (tab: JobTab) => T) =>
    Object.fromEntries(JOB_TABS.map((tab) => [tab, compute(tab)])) as Record<JobTab, T>;

  return {
    sectionsByTab: perTab((tab) => sectionsFor(tab, byTab[tab], now)),
    countByTab: perTab((tab) => byTab[tab].length),
    pendingActionsByTab: perTab(
      (tab) => byTab[tab].filter((entry) => awaitsMyAction(entry.proposal.status, entry.stage, isProvider)).length
    ),
  };
}
