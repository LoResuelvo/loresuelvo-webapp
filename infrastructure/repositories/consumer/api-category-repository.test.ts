import { describe, expect, it } from "vitest";
import { mapCategory } from "./api-category-repository";

describe("mapCategory", () => {
  it("keeps the icon and description chosen by the operator", () => {
    expect(mapCategory({ id: 1, name: "Gas", icon: "flame", description: "Calefones y cocinas" })).toEqual({
      id: 1,
      name: "Gas",
      icon: "flame",
      description: "Calefones y cocinas",
    });
  });

  it("uses empty values when the API does not send them", () => {
    expect(mapCategory({ id: 2, name: "Cerrajería" })).toEqual({ id: 2, name: "Cerrajería", icon: "", description: "" });
  });
});
