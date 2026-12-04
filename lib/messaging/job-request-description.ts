/**
 * Splits a job request description written by the assistant into its labeled
 * sections ("Situación observada: …", "Posibles causas: …"). Descriptions
 * written by the consumer come back as a single unlabeled section.
 */

/** Headings the assistant uses, in the order the backend prompt requests them. */
const ASSISTANT_HEADINGS = [
  "Situación observada",
  "Evidencia disponible",
  "Diagnóstico preliminar",
  "Posibles causas",
  "Urgencia y riesgos",
  "Recomendaciones para la visita",
];

export interface JobRequestDescriptionSection {
  label?: string;
  text: string;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const HEADING_PATTERN = new RegExp(
  `(?:^|\\s)(${ASSISTANT_HEADINGS.map(escapeRegExp).join("|")}):`,
  "gi",
);

export function parseJobRequestDescription(description: string): JobRequestDescriptionSection[] {
  const text = description.trim();
  if (!text) return [];

  const matches = Array.from(text.matchAll(HEADING_PATTERN));
  if (matches.length === 0) return [{ text }];

  const sections: JobRequestDescriptionSection[] = [];
  const leading = text.slice(0, matches[0].index).trim();
  if (leading) sections.push({ text: leading });

  matches.forEach((match, index) => {
    const start = (match.index ?? 0) + match[0].length;
    const end = index + 1 < matches.length ? matches[index + 1].index : text.length;
    const body = text.slice(start, end).trim();
    if (body) sections.push({ label: match[1], text: body });
  });

  return sections;
}
