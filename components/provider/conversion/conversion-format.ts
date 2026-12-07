import { t } from "@/infrastructure/i18n/translations";
import type { ConversionRatio } from "@/domain/provider/conversion";

/** Whole-number percentage for the funnel summary (66,67 → "67 %"). */
export function formatConversionPercentage(percentage: number | null): string {
  if (percentage === null) return t.providerConversion.unavailable;
  return `${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(Math.round(percentage))} %`;
}

export function formatConversionRatio(ratio: ConversionRatio, stageNoun: string): string {
  return `${ratio.numerator} de ${ratio.denominator} ${stageNoun} (${formatConversionPercentage(ratio.percentage)})`;
}

export function contractedHeadline(percentage: number | null): string | null {
  if (percentage === null) return null;
  const perTen = Math.round(percentage / 10);
  if (percentage > 0 && perTen === 0) return t.providerConversion.contractedLessThanOnePerTen;
  return t.providerConversion.contractedPerTen(perTen);
}

export function sentAgo(days: number): string {
  if (days === 0) return t.providerConversion.sentToday;
  if (days === 1) return t.providerConversion.sentYesterday;
  return t.providerConversion.sentDaysAgo(days);
}
