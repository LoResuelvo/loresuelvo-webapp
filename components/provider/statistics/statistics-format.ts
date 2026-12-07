import type { StatisticsGranularity } from "@/domain/provider/statistics-period";
import { t } from "@/infrastructure/i18n/translations";
import { formatCompactDate } from "@/lib/date/date-utils";

export function statisticsMoney(cents: number | null): string {
  if (cents === null) return t.providerActivity.unavailable;
  const whole = BigInt(cents) / BigInt(100);
  const fraction = (BigInt(Math.abs(cents)) % BigInt(100)).toString().padStart(2, "0");
  const signedWhole = cents < 0 && whole === BigInt(0) ? -0 : whole;
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" })
    .formatToParts(signedWhole)
    .map(part => part.type === "fraction" ? fraction : part.value)
    .join("");
}

export function statisticsDate(instant: string): string {
  const parts = new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires", year: "2-digit", month: "numeric", day: "numeric",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(instant));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(value => value.type === type)!.value;
  // Explicit separators keep SSR and browser output independent of localized spaces.
  return `${part("day")}/${part("month")}/${part("year")}, ${part("hour")}:${part("minute")}`;
}

export function statisticsDay(instant: string): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "America/Argentina/Buenos_Aires", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date(instant));
  const part = (type: "year" | "month" | "day") => parts.find(value => value.type === type)!.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function statisticsRange(from: string, to: string): string {
  return `${statisticsDate(from)} → ${statisticsDate(to)}`;
}

const wholePesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", minimumFractionDigits: 0, maximumFractionDigits: 0 });

/** Summary amount: drops ",00" for whole pesos and keeps cents otherwise. */
export function statisticsSummaryMoney(cents: number | null): string {
  if (cents === null) return t.providerActivity.unavailable;
  return cents % 100 === 0 ? wholePesos.format(cents / 100) : statisticsMoney(cents);
}

/** Rounded amount for averages shown in summaries (e.g. $ 62.167). */
export function statisticsRoundedMoney(cents: number | null): string {
  if (cents === null) return t.providerActivity.unavailable;
  return wholePesos.format(Math.round(cents / 100));
}

/** Whole-number percentage for summaries (88,89 → "89 %"). */
export function statisticsPercent(percentage: number | null): string {
  if (percentage === null) return t.providerActivity.unavailable;
  return `${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(Math.round(percentage))} %`;
}

/** Calendar day of an instant in Buenos Aires, as d/m/aa. */
export function statisticsShortDay(instant: string): string {
  return statisticsDate(instant).split(",")[0];
}

export function statisticsSigned(text: string, value: number | null): string {
  return value !== null && value > 0 ? `+${text}` : text;
}

export function statisticsLastDay(exclusiveEnd: string): string {
  return statisticsShortDay(new Date(Date.parse(exclusiveEnd) - 1).toISOString());
}

/** Time of an instant in Buenos Aires, as HH:mm. */
export function statisticsTime(instant: string): string {
  return statisticsDate(instant).split(", ")[1];
}

/** Accepts dd/mm/aaaa, ddmmaaaa or aaaa-mm-dd and returns aaaa-mm-dd, or null when it is not a real day. */
export function parseStatisticsDay(text: string): string | null {
  const value = text.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const local = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(value) ?? /^(\d{2})(\d{2})(\d{4})$/.exec(value);
  const [year, month, day] = iso ? [iso[1], iso[2], iso[3]] : local ? [local[3], local[2], local[1]] : [];
  if (!year || !month || !day) return null;
  const candidate = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  const date = new Date(`${candidate}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === candidate ? candidate : null;
}

/** Shows an aaaa-mm-dd value as dd/mm/aaaa; any other text is returned unchanged. */
export function displayStatisticsDay(value: string): string {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return iso ? `${iso[3]}/${iso[2]}/${iso[1]}` : value;
}

function dayAndMonth(instant: string): string {
  return statisticsShortDay(instant).split("/").slice(0, 2).join("/");
}

const monthName = new Intl.DateTimeFormat("es-AR", { timeZone: "America/Argentina/Buenos_Aires", month: "long", year: "numeric" });

export function statisticsIntervalParts(from: string, to: string, granularity: StatisticsGranularity): readonly string[] {
  const lastInstant = new Date(Date.parse(to) - 1).toISOString();
  if (granularity === "week") return [t.providerActivity.intervalWeekStart(dayAndMonth(from)), t.providerActivity.intervalWeekEnd(dayAndMonth(lastInstant))];
  const label = granularity === "month" ? monthName.format(new Date(from)).replace(" de ", " ") : formatCompactDate(from);
  return [label.charAt(0).toUpperCase() + label.slice(1)];
}

export function statisticsIntervalLabel(from: string, to: string, granularity: StatisticsGranularity): string {
  return statisticsIntervalParts(from, to, granularity).join(" ");
}
