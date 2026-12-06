import { Money } from "@/domain/shared/Money";
import { differenceInPlatformCalendarDays, formatCompactDateTime, formatTime } from "@/lib/date/date-utils";

export function formatAmountCents(amountCents: number): string {
  return Money.format(Money.create(amountCents));
}

export function formatScheduledOn(isoDate: string): string {
  return formatCompactDateTime(isoDate);
}

export function formatProposalTime(isoDate: string): string {
  return formatTime(isoDate);
}

export function jobsFromToday<T extends { scheduledOn: string }>(items: readonly T[], now: Date = new Date()): T[] {
  const time = (item: T) => new Date(item.scheduledOn).getTime();
  return items
    .filter((item) => differenceInPlatformCalendarDays(now, new Date(item.scheduledOn)) <= 0)
    .sort((a, b) => time(a) - time(b));
}

const normalizeForSearch = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es-AR");

/** True when every word of the query appears in the counterpart name, category or description. */
export function matchesProposalSearch(
  proposal: { description: string; counterpart: { name: string; surname: string; categoryName?: string | null } },
  query: string,
): boolean {
  const words = normalizeForSearch(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const { counterpart } = proposal;
  const haystack = normalizeForSearch(
    [counterpart.name, counterpart.surname, counterpart.categoryName ?? "", proposal.description].join(" "),
  );
  return words.every((word) => haystack.includes(word));
}

export type StatusVariant = "default" | "secondary" | "destructive" | "outline" | "success" | "warning";

export function getStatusBadge(status: string): { label: string; variant: StatusVariant } {
  switch (status) {
    case "pending":
      return { label: "Pendiente", variant: "warning" };
    case "accepted":
      return { label: "Aceptada", variant: "success" };
    case "rejected":
      return { label: "Rechazada", variant: "destructive" };
    default:
      return { label: status, variant: "default" };
  }
}
