import { describe, expect, it } from "vitest";
import { agendaGroup, awaitsMyAction, jobStage, jobTab, jobTabFrom } from "./job-stage";

const now = new Date(2026, 11, 4, 12, 0);
const at = (day: number, hour = 10) => new Date(2026, 11, day, hour, 0).toISOString();

describe("jobStage", () => {
  it("keeps a scheduled job upcoming until its date arrives", () => {
    expect(jobStage("scheduled", at(5), now)).toBe("upcoming");
    expect(jobStage("scheduled", at(4, 12), now)).toBe("to_report");
    expect(jobStage("scheduled", at(1), now)).toBe("to_report");
  });

  it("follows the work order once the job was reported or paid", () => {
    expect(jobStage("awaiting_payment", at(1), now)).toBe("awaiting_payment");
    expect(jobStage("paid", at(1), now)).toBe("paid");
  });
});

describe("jobTab", () => {
  it("places proposals by their answer and accepted jobs by their stage", () => {
    expect(jobTab("pending", null, at(9), now)).toBe("proposals");
    expect(jobTab("rejected", null, at(9), now)).toBe("history");
    expect(jobTab("accepted", "upcoming", at(9), now)).toBe("agenda");
    expect(jobTab("accepted", "to_report", at(1), now)).toBe("to_close");
    expect(jobTab("accepted", "awaiting_payment", at(1), now)).toBe("to_close");
    expect(jobTab("accepted", "paid", at(1), now)).toBe("history");
  });

  it("falls back to the date when the work order is unknown", () => {
    expect(jobTab("accepted", null, at(9), now)).toBe("agenda");
    expect(jobTab("accepted", null, at(1), now)).toBe("to_close");
  });
});

describe("awaitsMyAction", () => {
  it("asks the provider to report and the consumer to answer or pay", () => {
    expect(awaitsMyAction("accepted", "to_report", true)).toBe(true);
    expect(awaitsMyAction("accepted", "awaiting_payment", true)).toBe(false);
    expect(awaitsMyAction("accepted", "awaiting_payment", false)).toBe(true);
    expect(awaitsMyAction("pending", null, false)).toBe(true);
    expect(awaitsMyAction("pending", null, true)).toBe(false);
    expect(awaitsMyAction("rejected", null, false)).toBe(false);
  });
});

describe("agendaGroup", () => {
  it("groups upcoming jobs by calendar day", () => {
    expect(agendaGroup(at(4, 18), now)).toBe("today");
    expect(agendaGroup(at(5, 8), now)).toBe("tomorrow");
    expect(agendaGroup(at(10), now)).toBe("this_week");
    expect(agendaGroup(at(11), now)).toBe("later");
  });
});

describe("jobTabFrom", () => {
  it("accepts a known tab", () => {
    expect(jobTabFrom("to_close")).toBe("to_close");
  });

  it("ignores unknown or repeated values", () => {
    expect(jobTabFrom("payments")).toBeUndefined();
    expect(jobTabFrom(["to_close"])).toBeUndefined();
    expect(jobTabFrom(undefined)).toBeUndefined();
  });
});
