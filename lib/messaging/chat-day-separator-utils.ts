import {
  differenceInPlatformCalendarDays,
  getPlatformDateParts,
  getPlatformDayKey,
  toValidDate,
} from "@/lib/date/date-utils";

export type ChatDaySeparatorInfo =
  | { key: string; kind: "today" | "yesterday"; date: Date }
  | { key: string; kind: "weekday"; weekdayIndex: number; date: Date }
  | { key: string; kind: "date"; date: Date };

export function getChatDaySeparatorInfo(
  timestamp?: string | null,
  referenceDate: Date = new Date(),
): ChatDaySeparatorInfo | null {
  const date = toValidDate(timestamp);
  if (!date) return null;

  const daysAgo = differenceInPlatformCalendarDays(referenceDate, date);
  const key = getPlatformDayKey(date);

  if (daysAgo === 0) return { key, kind: "today", date };
  if (daysAgo === 1) return { key, kind: "yesterday", date };
  if (daysAgo >= 2 && daysAgo < 7) {
    return { key, kind: "weekday", weekdayIndex: getPlatformDateParts(date).weekdayIndex, date };
  }

  return { key, kind: "date", date };
}
