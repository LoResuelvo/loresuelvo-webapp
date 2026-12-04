import { describe, expect, it } from "vitest";
import { parseJobRequestDescription } from "./job-request-description";

describe("parseJobRequestDescription", () => {
  it("keeps a consumer description as a single section", () => {
    expect(parseJobRequestDescription("Tengo una fuga en la cocina.")).toEqual([
      { text: "Tengo una fuga en la cocina." },
    ]);
  });

  it("splits inline assistant headings into labeled sections", () => {
    const description =
      "Situación observada: no enciende. Evidencia disponible: relato del consumidor. " +
      "Diagnóstico preliminar: falla no determinada. Posibles causas: un componente interno.";

    expect(parseJobRequestDescription(description)).toEqual([
      { label: "Situación observada", text: "no enciende." },
      { label: "Evidencia disponible", text: "relato del consumidor." },
      { label: "Diagnóstico preliminar", text: "falla no determinada." },
      { label: "Posibles causas", text: "un componente interno." },
    ]);
  });

  it("supports headings on separate lines and keeps leading text", () => {
    const description = "Resumen breve.\nSituación observada:\nhay humedad\nPosibles causas: caño roto";

    expect(parseJobRequestDescription(description)).toEqual([
      { text: "Resumen breve." },
      { label: "Situación observada", text: "hay humedad" },
      { label: "Posibles causas", text: "caño roto" },
    ]);
  });

  it("returns no sections for an empty description", () => {
    expect(parseJobRequestDescription("   ")).toEqual([]);
  });
});
