import { describe, expect, it } from "vitest";
import {
  differenceInPlatformCalendarDays,
  formatCompactDate,
  formatCompactDateTime,
  formatConversationLastMessageDate,
  formatDate,
  formatDateTime,
  formatRelativeDateTime,
  formatTime,
  getPlatformDayKey,
} from "./date-utils";

// All inputs carry an explicit offset so the expectations do not depend on the
// time zone of the machine running the tests (servers run in UTC).

describe("formatTime", () => {
  it("formats in 24 h Argentina time without a. m./p. m. or hs", () => {
    expect(formatTime("2026-10-26T18:00:00Z")).toBe("15:00");
    expect(formatTime("2026-10-26T11:52:00Z")).toBe("08:52");
    expect(formatTime(new Date("2026-10-27T02:30:00Z"))).toBe("23:30");
  });

  it("applies the offset of timestamps that already carry one", () => {
    expect(formatTime("2026-10-26T09:17:00-03:00")).toBe("09:17");
    expect(formatTime("2026-10-26T12:17:00+00:00")).toBe("09:17");
  });

  it("returns an empty string for missing or invalid input", () => {
    expect(formatTime(null)).toBe("");
    expect(formatTime(undefined)).toBe("");
    expect(formatTime("not-a-date")).toBe("");
  });
});

describe("formatDate and formatDateTime", () => {
  it("formats the Argentina calendar day as dd/mm/yyyy", () => {
    expect(formatDate("2026-10-26T18:00:00Z")).toBe("26/10/2026");
    // 01:00 UTC on the 27th is still the 26th in Buenos Aires.
    expect(formatDate("2026-10-27T01:00:00Z")).toBe("26/10/2026");
  });

  it("joins date and time with a middle dot", () => {
    expect(formatDateTime("2026-10-26T18:00:00Z")).toBe("26/10/2026 · 15:00");
  });
});

describe("formatCompactDate and formatCompactDateTime", () => {
  it("formats lowercase weekday, day and month", () => {
    expect(formatCompactDate("2026-10-26T18:00:00Z")).toBe("lun 26/10");
    expect(formatCompactDate("2026-10-28T12:00:00Z")).toBe("mié 28/10");
  });

  it("formats the compact date with time", () => {
    expect(formatCompactDateTime("2026-10-26T18:00:00Z")).toBe("lun 26/10 · 15:00");
    expect(formatCompactDateTime("2026-11-01T02:00:00Z")).toBe("sáb 31/10 · 23:00");
  });
});

describe("platform calendar days", () => {
  it("compares calendar days in Argentina time", () => {
    const reference = new Date("2026-10-27T02:00:00Z"); // 26/10 23:00 ART
    expect(getPlatformDayKey(reference)).toBe("2026-10-26");
    expect(differenceInPlatformCalendarDays(reference, new Date("2026-10-26T12:00:00Z"))).toBe(0);
    expect(differenceInPlatformCalendarDays(reference, new Date("2026-10-26T02:00:00Z"))).toBe(1);
  });
});

describe("formatRelativeDateTime", () => {
  const reference = new Date("2026-10-26T14:00:00Z"); // lun 26/10 11:00 ART

  it("shows today and yesterday with the time", () => {
    expect(formatRelativeDateTime("2026-10-26T11:40:00Z", reference)).toBe("Hoy, 08:40");
    expect(formatRelativeDateTime("2026-10-25T22:15:00Z", reference)).toBe("Ayer, 19:15");
  });

  it("shows the date for older events", () => {
    expect(formatRelativeDateTime("2026-10-20T12:00:00Z", reference)).toBe("20/10/2026");
  });
});

describe("formatConversationLastMessageDate", () => {
  // Wednesday, August 26, 2026 at 15:30 in Buenos Aires.
  const referenceDate = new Date("2026-08-26T15:30:00-03:00");

  it("returns empty string when input is null, undefined or empty", () => {
    expect(formatConversationLastMessageDate(null, referenceDate)).toBe("");
    expect(formatConversationLastMessageDate(undefined, referenceDate)).toBe("");
    expect(formatConversationLastMessageDate("", referenceDate)).toBe("");
  });

  it("returns empty string when date is invalid", () => {
    expect(formatConversationLastMessageDate("invalid-date", referenceDate)).toBe("");
  });

  it("returns only HH:mm in Argentina time for messages from today", () => {
    expect(formatConversationLastMessageDate("2026-08-26T05:52:00-03:00", referenceDate)).toBe("05:52");
    expect(formatConversationLastMessageDate("2026-08-26T14:30:00-03:00", referenceDate)).toBe("14:30");
    // Same instant as the AI chat message bubble (09:17 ART), sent as UTC.
    expect(formatConversationLastMessageDate("2026-08-26T12:17:00Z", referenceDate)).toBe("09:17");
  });

  it("returns 'Ayer' for messages from yesterday", () => {
    expect(formatConversationLastMessageDate("2026-08-25T20:15:00-03:00", referenceDate)).toBe("Ayer");
    expect(formatConversationLastMessageDate("2026-08-25T01:00:00-03:00", referenceDate)).toBe("Ayer");
  });

  it("returns the day of the week in Spanish for messages between 2 and 6 days ago", () => {
    expect(formatConversationLastMessageDate("2026-08-24T10:00:00-03:00", referenceDate)).toBe("Lunes");
    expect(formatConversationLastMessageDate("2026-08-23T11:00:00-03:00", referenceDate)).toBe("Domingo");
    expect(formatConversationLastMessageDate("2026-08-22T12:00:00-03:00", referenceDate)).toBe("Sábado");
    expect(formatConversationLastMessageDate("2026-08-21T13:00:00-03:00", referenceDate)).toBe("Viernes");
    expect(formatConversationLastMessageDate("2026-08-20T14:00:00-03:00", referenceDate)).toBe("Jueves");
  });

  it("returns full date with year dd/MM/yyyy for messages 7 or more days ago", () => {
    expect(formatConversationLastMessageDate("2026-08-19T15:30:00-03:00", referenceDate)).toBe("19/08/2026");
    expect(formatConversationLastMessageDate("2026-08-16T10:00:00-03:00", referenceDate)).toBe("16/08/2026");
    expect(formatConversationLastMessageDate("2025-08-26T15:30:00-03:00", referenceDate)).toBe("26/08/2025");
  });
});
