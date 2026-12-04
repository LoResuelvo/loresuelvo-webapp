/**
 * Parser mínimo y seguro para las respuestas del asistente.
 *
 * Reconoce encabezados (markdown `#` o líneas cortas terminadas en ":"),
 * listas numeradas y con viñetas, negritas (`**texto**`) y párrafos.
 * Las secciones de advertencia ("Detenete y contactá a un profesional si…")
 * se agrupan para destacarlas. No genera HTML: la UI renderiza los bloques.
 */

export type InlineSegment = { text: string; bold: boolean };

export type AssistantBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "ordered-list"; items: string[] }
  | { kind: "bullet-list"; items: string[] };

export type AssistantSection = {
  heading?: string;
  isWarning: boolean;
  blocks: AssistantBlock[];
};

const MARKDOWN_HEADING = /^#{1,6}\s+(.+?)\s*#*$/;
const BOLD_LINE = /^\*\*(.+?)\*\*:?$/;
const ORDERED_ITEM = /^\d{1,2}[.)]\s+(.+)$/;
const BULLET_ITEM = /^[-*•]\s+(.+)$/;
const MAX_COLON_HEADING_LENGTH = 80;
const WARNING_HEADING =
  /deten[eé]te|\bpar[aá] y\b|precauci[oó]n|advertencia|cuidado|peligro|importante|atenci[oó]n|urgen|contact[aá] a un (?:profesional|especialista)|llam[aá] a un/i;

function asHeading(line: string): string | null {
  const markdown = MARKDOWN_HEADING.exec(line);
  if (markdown) return stripTrailingColon(markdown[1]);

  const bold = BOLD_LINE.exec(line);
  if (bold) return stripTrailingColon(bold[1]);

  if (line.endsWith(":") && line.length <= MAX_COLON_HEADING_LENGTH) {
    return stripTrailingColon(line.replace(/\*\*/g, ""));
  }
  return null;
}

function stripTrailingColon(text: string): string {
  return text.trim().replace(/:$/, "").trim();
}

/** Encabezados que el backend le pide al asistente para las guías de autorreparación. */
const GUIDANCE_HEADINGS = [
  "Qué parece estar ocurriendo",
  "Antes de empezar",
  "Pasos",
  "Cómo comprobarlo",
  "Detenete y contactá a un profesional si",
];

const INLINE_GUIDANCE_HEADING = new RegExp(
  `[ \\t]*(${GUIDANCE_HEADINGS.join("|")}):[ \\t]*`,
  "g",
);

/** Punto pegado al comienzo de la oración siguiente ("intentos.El problema"). */
const GLUED_SENTENCE = /([a-záéíóúñ)])\.(?=[A-ZÁÉÍÓÚÑ¿¡])/g;

/**
 * El modelo a veces escribe los encabezados en la misma línea que su contenido
 * ("Pasos:1. Retirá…") o pega los ítems de una lista sin salto de línea.
 * Se normaliza a un encabezado por línea y una oración suelta por línea.
 */
function normalizeAssistantContent(content: string): string {
  return content
    .replace(INLINE_GUIDANCE_HEADING, "\n\n$1:\n")
    .replace(GLUED_SENTENCE, "$1.\n");
}

export function parseAssistantBlocks(content: string): AssistantBlock[] {
  const blocks: AssistantBlock[] = [];
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ kind: "paragraph", text: paragraph.join("\n") });
      paragraph = [];
    }
  };

  const pushListItem = (kind: "ordered-list" | "bullet-list", item: string) => {
    flushParagraph();
    const last = blocks[blocks.length - 1];
    if (last && last.kind === kind) {
      last.items.push(item);
    } else {
      blocks.push({ kind, items: [item] });
    }
  };

  for (const rawLine of normalizeAssistantContent(content).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === "") {
      flushParagraph();
      continue;
    }

    const ordered = ORDERED_ITEM.exec(line);
    if (ordered) {
      pushListItem("ordered-list", ordered[1]);
      continue;
    }

    const bullet = BULLET_ITEM.exec(line);
    if (bullet) {
      pushListItem("bullet-list", bullet[1]);
      continue;
    }

    const heading = asHeading(line);
    if (heading) {
      flushParagraph();
      blocks.push({ kind: "heading", text: heading });
      continue;
    }

    paragraph.push(line);
  }
  flushParagraph();
  return blocks;
}

export function groupAssistantSections(blocks: AssistantBlock[]): AssistantSection[] {
  const sections: AssistantSection[] = [];
  let current: AssistantSection = { isWarning: false, blocks: [] };

  for (const block of blocks) {
    if (block.kind === "heading") {
      if (current.heading !== undefined || current.blocks.length > 0) {
        sections.push(current);
      }
      current = { heading: block.text, isWarning: WARNING_HEADING.test(block.text), blocks: [] };
      continue;
    }
    current.blocks.push(block);
  }
  if (current.heading !== undefined || current.blocks.length > 0) {
    sections.push(current);
  }
  return sections.map(listWarningConditions);
}

/** En una advertencia, cada línea suelta es una condición: se muestran como lista. */
function listWarningConditions(section: AssistantSection): AssistantSection {
  if (!section.isWarning) return section;
  return {
    ...section,
    blocks: section.blocks.map((block) => {
      if (block.kind !== "paragraph") return block;
      const lines = block.text.split("\n").filter((line) => line.trim() !== "");
      return lines.length > 1 ? { kind: "bullet-list", items: lines } : block;
    }),
  };
}

export function parseInlineSegments(text: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  const pattern = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index), bold: false });
    }
    segments.push({ text: match[1], bold: true });
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), bold: false });
  }
  return segments;
}
