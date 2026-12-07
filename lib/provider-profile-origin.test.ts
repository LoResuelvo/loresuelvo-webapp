import { describe, expect, it } from "vitest";
import { parseProviderProfileOrigin, providerProfileHref } from "./provider-profile-origin";

describe("provider profile origin", () => {
  it.each([
    [{ kind: "chat" } as const, "/consumidor/prestadores/7?desde=chat"],
    [{ kind: "assistant", conversationId: "9077" } as const, "/consumidor/prestadores/7?desde=asistente&consulta=9077"],
    [{ kind: "search", categoryId: 2 } as const, "/consumidor/prestadores/7?category_id=2"],
    [{ kind: "search" } as const, "/consumidor/prestadores/7"],
  ])("links to the profile remembering where the consumer came from", (origin, href) => {
    expect(providerProfileHref(7, origin)).toBe(href);
  });

  it("reads back the origin written in the profile link", () => {
    expect(parseProviderProfileOrigin({ desde: "chat" })).toEqual({ kind: "chat" });
    expect(parseProviderProfileOrigin({ desde: "asistente", consulta: "9077" })).toEqual({
      kind: "assistant",
      conversationId: "9077",
    });
    expect(parseProviderProfileOrigin({ category_id: "2" })).toEqual({ kind: "search", categoryId: 2 });
  });

  it("falls back to the search when the origin is not valid", () => {
    expect(parseProviderProfileOrigin({ desde: "asistente", consulta: "//malicioso" })).toEqual({
      kind: "search",
      categoryId: undefined,
    });
    expect(parseProviderProfileOrigin({ category_id: "-3" })).toEqual({ kind: "search", categoryId: undefined });
  });
});
