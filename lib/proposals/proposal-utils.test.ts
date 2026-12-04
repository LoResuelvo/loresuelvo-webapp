import { describe, expect, it, test } from "vitest";
import {
  formatAmountCents,
  formatScheduledOn,
  getStatusBadge,
  matchesProposalSearch,
  orderUpcomingFirst,
} from "./proposal-utils";

test("formatAmountCents correctly formats cents to currency", () => {
  expect(formatAmountCents(1500050)).toBe("$ 15.000,50");
  expect(formatAmountCents(1000)).toBe("$ 10,00");
});

test("formatScheduledOn correctly formats ISO date to date and time", () => {
  expect(formatScheduledOn("2026-10-26T18:00:00Z")).toBe("lun 26/10 · 15:00");
});

test("getStatusBadge returns correct label and variant", () => {
  expect(getStatusBadge("pending")).toEqual({ label: "Pendiente", variant: "warning" });
  expect(getStatusBadge("accepted")).toEqual({ label: "Aceptada", variant: "success" });
  expect(getStatusBadge("rejected")).toEqual({ label: "Rechazada", variant: "destructive" });
  expect(getStatusBadge("unknown")).toEqual({ label: "unknown", variant: "default" });
});

describe("orderUpcomingFirst", () => {
  it("lists the next jobs first and the past ones after, most recent first", () => {
    const now = new Date("2026-12-04T12:00:00Z");
    const jobs = [
      { id: "past-old", scheduledOn: "2026-10-02T14:30:00Z" },
      { id: "next-later", scheduledOn: "2026-12-09T12:30:00Z" },
      { id: "past-recent", scheduledOn: "2026-12-02T22:00:00Z" },
      { id: "next-soon", scheduledOn: "2026-12-05T09:00:00Z" },
    ];

    expect(orderUpcomingFirst(jobs, now).map((job) => job.id)).toEqual(["next-soon", "next-later", "past-recent", "past-old"]);
  });
});

describe("matchesProposalSearch", () => {
  const proposal = {
    description: "Recarga de gas R410A para split",
    counterpart: { name: "Matías", surname: "Quiroga", categoryName: "Climatización" },
  };

  it("finds by name, surname, category or description ignoring accents and case", () => {
    expect(matchesProposalSearch(proposal, "matias")).toBe(true);
    expect(matchesProposalSearch(proposal, "QUIROGA")).toBe(true);
    expect(matchesProposalSearch(proposal, "climatizacion")).toBe(true);
    expect(matchesProposalSearch(proposal, "split gas")).toBe(true);
    expect(matchesProposalSearch(proposal, "  ")).toBe(true);
  });

  it("rejects proposals missing any of the words", () => {
    expect(matchesProposalSearch(proposal, "split plomería")).toBe(false);
  });
});
