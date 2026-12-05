import { describe, expect, it } from "vitest";
import { describeJobSchedule } from "./job-schedule";

describe("describeJobSchedule", () => {
  it("spells out the day, the hours and how long the job takes", () => {
    expect(describeJobSchedule("2026-12-03T01:00:00Z", 90)).toEqual({
      day: "Miércoles 2 de diciembre",
      hours: "De 22:00 a 23:30 hs",
      duration: "Dura aproximadamente 1 h 30 min",
    });
  });

  it("gives only the start time when the duration is unknown", () => {
    expect(describeJobSchedule("2026-12-03T01:00:00Z")).toEqual({
      day: "Miércoles 2 de diciembre",
      hours: "A las 22:00 hs",
      duration: "",
    });
  });
});
