import { describe, expect, it } from "vitest";
import {
  groupAssistantSections,
  parseAssistantBlocks,
  parseInlineSegments,
} from "./assistant-message-format";

describe("parseAssistantBlocks", () => {
  it("keeps a plain reply as a single paragraph", () => {
    expect(parseAssistantBlocks("Revisá si el agua sale desde la rosca del sifón.")).toEqual([
      { kind: "paragraph", text: "Revisá si el agua sale desde la rosca del sifón." },
    ]);
  });

  it("recognizes colon headings, numbered lists and bullets", () => {
    const content = [
      "Qué parece estar ocurriendo:",
      "El disyuntor salta por una fuga a tierra.",
      "",
      "Pasos:",
      "1. Cortá la luz desde el tablero.",
      "2) Desenchufá los artefactos.",
      "- Usá guantes secos",
      "* No toques cables pelados",
    ].join("\n");

    expect(parseAssistantBlocks(content)).toEqual([
      { kind: "heading", text: "Qué parece estar ocurriendo" },
      { kind: "paragraph", text: "El disyuntor salta por una fuga a tierra." },
      { kind: "heading", text: "Pasos" },
      { kind: "ordered-list", items: ["Cortá la luz desde el tablero.", "Desenchufá los artefactos."] },
      { kind: "bullet-list", items: ["Usá guantes secos", "No toques cables pelados"] },
    ]);
  });

  it("recognizes markdown and bold-only headings", () => {
    expect(parseAssistantBlocks("## Antes de empezar\n**Materiales:**")).toEqual([
      { kind: "heading", text: "Antes de empezar" },
      { kind: "heading", text: "Materiales" },
    ]);
  });

  it("does not treat long sentences ending with a colon as headings", () => {
    const sentence = `${"Esto es una oración bastante larga que explica el contexto del problema ".repeat(2)}así:`;
    expect(parseAssistantBlocks(sentence)).toEqual([{ kind: "paragraph", text: sentence }]);
  });
});

describe("groupAssistantSections", () => {
  it("marks the stop-and-call-a-professional section as a warning", () => {
    const sections = groupAssistantSections(
      parseAssistantBlocks("Pasos:\n1. Cortá la luz.\n\nDetenete y contactá a un profesional si:\n- Sentís olor a quemado"),
    );

    expect(sections).toEqual([
      { heading: "Pasos", isWarning: false, blocks: [{ kind: "ordered-list", items: ["Cortá la luz."] }] },
      {
        heading: "Detenete y contactá a un profesional si",
        isWarning: true,
        blocks: [{ kind: "bullet-list", items: ["Sentís olor a quemado"] }],
      },
    ]);
  });

  it("splits guidance headings written inline with their content", () => {
    const sections = groupAssistantSections(
      parseAssistantBlocks(
        "Antes de empezar:Tené un balde a mano.\nPasos:1. Desenroscá el sifón.\n2. Limpialo.\n" +
          "Cómo comprobarlo: Abrí la canilla.\n" +
          "Detenete y contactá a un profesional si:El agua no drena.El problema empeora.",
      ),
    );

    expect(sections).toEqual([
      { heading: "Antes de empezar", isWarning: false, blocks: [{ kind: "paragraph", text: "Tené un balde a mano." }] },
      {
        heading: "Pasos",
        isWarning: false,
        blocks: [{ kind: "ordered-list", items: ["Desenroscá el sifón.", "Limpialo."] }],
      },
      { heading: "Cómo comprobarlo", isWarning: false, blocks: [{ kind: "paragraph", text: "Abrí la canilla." }] },
      {
        heading: "Detenete y contactá a un profesional si",
        isWarning: true,
        blocks: [{ kind: "bullet-list", items: ["El agua no drena.", "El problema empeora."] }],
      },
    ]);
  });
});

describe("parseInlineSegments", () => {
  it("splits bold fragments without producing markup", () => {
    expect(parseInlineSegments("Cortá **la llave general** antes.")).toEqual([
      { text: "Cortá ", bold: false },
      { text: "la llave general", bold: true },
      { text: " antes.", bold: false },
    ]);
  });
});
