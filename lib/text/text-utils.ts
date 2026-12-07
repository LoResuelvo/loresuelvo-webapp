export const MESSAGE_VISIBLE_LINES = 7;

export function shouldShowExpandButton(
  content: string,
  maxCharsPerLine = 40,
  maxVisibleLines = MESSAGE_VISIBLE_LINES
): boolean {
  const estimatedLines = content
    .split("\n")
    .reduce((lines, line) => lines + Math.max(1, Math.ceil(line.length / maxCharsPerLine)), 0);
  return estimatedLines > maxVisibleLines;
}

/**
 * Returns the initials of a given name.
 * Handles single names, multiple names, and removes extra spaces.
 * E.g., "Juan Perez" -> "JP", "Ana" -> "A"
 */
export function getInitials(name: string): string {
  if (!name) return "";
  
  const words = name.trim().split(/\s+/);
  
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].charAt(0).toUpperCase();
  
  return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
}

const normalizeForSearch = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es-AR");

export function matchesSearchQuery(texts: readonly string[], query: string): boolean {
  const words = normalizeForSearch(query).split(/\s+/).filter(Boolean);
  const haystack = normalizeForSearch(texts.join(" "));
  return words.every((word) => haystack.includes(word));
}
