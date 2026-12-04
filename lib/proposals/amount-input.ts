/**
 * Helpers for the proposal amount field. The form keeps the raw decimal string
 * sent to the API ("20000", "15000.50"); the input shows it grouped ("20.000",
 * "15.000,50") while the provider types.
 */

const MAX_DECIMALS = 2;

function groupThousands(integerPart: string): string {
  const normalized = integerPart.replace(/^0+(?=\d)/, "");
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Raw decimal string → display text ("20000.5" → "20.000,5"). */
export function formatAmountInput(raw: string): string {
  if (!raw) return "";
  const [integerPart, decimalPart] = raw.split(".");
  const grouped = groupThousands(integerPart ?? "");
  return decimalPart === undefined ? grouped : `${grouped || "0"},${decimalPart}`;
}

/**
 * Display text → raw decimal string. A comma is the decimal separator; dots are
 * thousands separators, except a single dot after an ungrouped integer of more
 * than three digits and followed by one or two digits ("15000.50"). Deleting a
 * digit from "1.000" yields "1.00", which stays a thousands group ("100").
 */
export function parseAmountInput(text: string): string {
  const cleaned = text.replace(/[^\d.,]/g, "");
  if (!cleaned) return "";

  const commaIndex = cleaned.indexOf(",");
  if (commaIndex >= 0) {
    const integerPart = cleaned.slice(0, commaIndex).replace(/\./g, "");
    const decimalPart = cleaned.slice(commaIndex + 1).replace(/\D/g, "").slice(0, MAX_DECIMALS);
    return `${integerPart || "0"}.${decimalPart}`;
  }

  const decimalPoint = cleaned.match(/^(\d{4,})\.(\d{1,2})$/);
  if (decimalPoint) {
    return `${decimalPoint[1]}.${decimalPoint[2]}`;
  }

  return cleaned.replace(/\./g, "");
}
