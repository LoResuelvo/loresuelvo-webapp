/**
 * Date and time formatting for the UI.
 *
 * Every helper formats in the platform time zone (America/Argentina/Buenos_Aires)
 * regardless of where it runs. Server Components and mappers execute in UTC, so
 * relying on the runtime time zone shifts times by three hours.
 *
 * Formats: time "15:00" (24 h), date "26/10/2026", compact "lun 26/10 · 15:00".
 */

export const PLATFORM_TIME_ZONE = "America/Argentina/Buenos_Aires";

const DAYS_OF_WEEK = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

const SHORT_DAYS_OF_WEEK = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type DateInput = string | Date | null | undefined;

interface PlatformDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  weekdayIndex: number;
}

const PARTS_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: PLATFORM_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Parses an input into a valid Date, or returns null. */
export function toValidDate(input: DateInput): Date | null {
  if (!input) return null;
  const date = typeof input === "string" ? new Date(input) : input;
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Calendar and clock components of a date as seen in the platform time zone. */
export function getPlatformDateParts(date: Date): PlatformDateParts {
  const parts = PARTS_FORMATTER.formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  const year = read("year");
  const month = read("month");
  const day = read("day");
  const weekdayIndex = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

  return { year, month, day, hour: read("hour") % 24, minute: read("minute"), weekdayIndex };
}

/** "yyyy-MM-dd" calendar day in the platform time zone. */
export function getPlatformDayKey(date: Date): string {
  const { year, month, day } = getPlatformDateParts(date);
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** Calendar days between two dates in the platform time zone (reference − date). */
export function differenceInPlatformCalendarDays(referenceDate: Date, date: Date): number {
  const toUtcDay = (value: Date) => {
    const { year, month, day } = getPlatformDateParts(value);
    return Date.UTC(year, month - 1, day);
  };
  return Math.round((toUtcDay(referenceDate) - toUtcDay(date)) / MS_PER_DAY);
}

/** "15:00" */
export function formatTime(input: DateInput): string {
  const date = toValidDate(input);
  if (!date) return "";
  const { hour, minute } = getPlatformDateParts(date);
  return `${pad(hour)}:${pad(minute)}`;
}

/** "26/10/2026" */
export function formatDate(input: DateInput): string {
  const date = toValidDate(input);
  if (!date) return "";
  const { year, month, day } = getPlatformDateParts(date);
  return `${pad(day)}/${pad(month)}/${year}`;
}

/** "26/10/2026 · 15:00" */
export function formatDateTime(input: DateInput): string {
  const date = toValidDate(input);
  if (!date) return "";
  return `${formatDate(date)} · ${formatTime(date)}`;
}

/** "lun 26/10" */
export function formatCompactDate(input: DateInput): string {
  const date = toValidDate(input);
  if (!date) return "";
  const { month, day, weekdayIndex } = getPlatformDateParts(date);
  return `${SHORT_DAYS_OF_WEEK[weekdayIndex]} ${pad(day)}/${pad(month)}`;
}

/** "lun 26/10 · 15:00" */
export function formatCompactDateTime(input: DateInput): string {
  const date = toValidDate(input);
  if (!date) return "";
  return `${formatCompactDate(date)} · ${formatTime(date)}`;
}

export function formatLongDate(input: DateInput): string {
  const date = toValidDate(input);
  if (!date) return "";
  const { month, day, weekdayIndex } = getPlatformDateParts(date);
  return `${DAYS_OF_WEEK[weekdayIndex]} ${day} de ${MONTHS[month - 1]}`;
}

export function formatEndTime(input: DateInput, durationMinutes: number): string {
  const date = toValidDate(input);
  if (!date) return "";
  return formatTime(new Date(date.getTime() + durationMinutes * 60_000));
}

/**
 * Relative timestamp for recent events:
 * - Today: "Hoy, 08:40"
 * - Yesterday: "Ayer, 08:40"
 * - Older or future: "26/10/2026"
 */
export function formatRelativeDateTime(input: DateInput, referenceDate: Date = new Date()): string {
  const date = toValidDate(input);
  if (!date) return "";

  const daysAgo = differenceInPlatformCalendarDays(referenceDate, date);
  if (daysAgo === 0) return `Hoy, ${formatTime(date)}`;
  if (daysAgo === 1) return `Ayer, ${formatTime(date)}`;
  return formatDate(date);
}

/**
 * Formats a message timestamp for conversation list items:
 * - Today: "HH:mm" (e.g. "05:52", "14:30")
 * - Yesterday: "Ayer"
 * - 2 to 6 days ago: Name of the day in Spanish (e.g. "Lunes", "Martes")
 * - 7 or more days ago: Full date with year "dd/MM/yyyy" (e.g. "19/08/2026")
 */
export function formatConversationLastMessageDate(
  dateInput?: DateInput,
  referenceDate: Date = new Date()
): string {
  const date = toValidDate(dateInput);
  if (!date) return "";

  const daysAgo = differenceInPlatformCalendarDays(referenceDate, date);
  if (daysAgo === 0) return formatTime(date);
  if (daysAgo === 1) return "Ayer";
  if (daysAgo >= 2 && daysAgo < 7) {
    return DAYS_OF_WEEK[getPlatformDateParts(date).weekdayIndex];
  }

  return formatDate(date);
}
