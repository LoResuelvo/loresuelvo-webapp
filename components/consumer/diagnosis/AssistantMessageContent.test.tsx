import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AssistantMessageContent } from "./AssistantMessageContent";

describe("AssistantMessageContent", () => {
  it("renders headings, real lists and a highlighted warning box", () => {
    render(
      <AssistantMessageContent
        content={[
          "Qué parece estar ocurriendo:",
          "Una fuga en el **sifón**.",
          "Pasos:",
          "1. Cerrá la llave de paso.",
          "2. Ajustá la rosca.",
          "Detenete y contactá a un profesional si:",
          "- El agua no deja de salir",
        ].join("\n")}
      />,
    );

    expect(screen.getByRole("heading", { name: "Qué parece estar ocurriendo" })).toBeInTheDocument();
    expect(screen.getByText("sifón").tagName).toBe("STRONG");
    const steps = screen.getAllByRole("list")[0];
    expect(steps.tagName).toBe("OL");
    expect(within(steps).getAllByRole("listitem")).toHaveLength(2);

    const warning = screen.getByRole("note");
    expect(within(warning).getByRole("heading", { name: "Detenete y contactá a un profesional si" })).toBeInTheDocument();
    expect(within(warning).getByText("El agua no deja de salir")).toBeInTheDocument();
  });

  it("renders a plain reply as a single paragraph", () => {
    render(<AssistantMessageContent content="Revisá si el agua sale desde la rosca del sifón." />);

    expect(screen.getByText("Revisá si el agua sale desde la rosca del sifón.").tagName).toBe("P");
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
  });
});
