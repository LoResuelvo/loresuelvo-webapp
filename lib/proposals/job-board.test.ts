import { describe, expect, it } from "vitest";
import type { ServiceProposalSummary } from "@/domain/messaging/types";
import { buildJobBoard, type JobEntry } from "./job-board";

const now = new Date(2026, 11, 4, 12, 0);
const entry = (id: number, scheduledOn: Date, status: ServiceProposalSummary["status"], stage: JobEntry["stage"]): JobEntry => ({
  proposal: {
    id,
    conversationId: id,
    amountCents: 1000,
    scheduledOn: scheduledOn.toISOString(),
    description: "",
    estimatedDurationMinutes: 60,
    status,
    createdOn: new Date(2026, 10, id).toISOString(),
    counterpart: { id, role: "consumer", name: `N${id}`, surname: "" },
  },
  stage,
  hasOpenClaim: false,
});

describe("buildJobBoard", () => {
  it("groups the agenda by day and the history by month, latest month first", () => {
    const board = buildJobBoard(
      [
        entry(1, new Date(2026, 11, 4, 18), "accepted", "upcoming"),
        entry(2, new Date(2026, 11, 20), "accepted", "upcoming"),
        entry(3, new Date(2026, 11, 5, 9), "accepted", "upcoming"),
        entry(4, new Date(2026, 9, 3), "accepted", "paid"),
        entry(5, new Date(2026, 10, 14), "accepted", "paid"),
        entry(6, new Date(2026, 10, 2), "rejected", null),
      ],
      true,
      now
    );

    expect(board.sectionsByTab.agenda.map((section) => [section.id, section.entries.map((e) => e.proposal.id)])).toEqual([
      ["agenda-today", [1]],
      ["agenda-tomorrow", [3]],
      ["agenda-later", [2]],
    ]);
    expect(board.sectionsByTab.history.map((section) => section.entries.map((e) => e.proposal.id))).toEqual([[5, 6], [4]]);
    expect(board.countByTab).toEqual({ proposals: 0, agenda: 3, to_close: 0, history: 3 });
  });

  it("puts what is left to report before what waits for the payment, oldest first", () => {
    const board = buildJobBoard(
      [
        entry(1, new Date(2026, 11, 1), "accepted", "awaiting_payment"),
        entry(2, new Date(2026, 11, 3), "accepted", "to_report"),
        entry(3, new Date(2026, 10, 28), "accepted", "to_report"),
      ],
      true,
      now
    );

    expect(board.sectionsByTab.to_close.map((section) => [section.id, section.entries.map((e) => e.proposal.id)])).toEqual([
      ["closing-to_report", [3, 2]],
      ["closing-awaiting_payment", [1]],
    ]);
    expect(board.pendingActionsByTab.to_close).toBe(2);
  });
});
