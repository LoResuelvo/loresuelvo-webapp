import { describe, expect, it, vi } from "vitest";
import { countAvailableProviders } from "./count-available-providers";
import type { ProviderRepository } from "@/ports/consumer/provider-repository";
import type { Provider } from "@/domain/provider/types";

const provider = (id: number): Provider => ({ id, name: "Ana", surname: "Pérez", categoryName: "Plomería", identityVerified: false });

describe("countAvailableProviders", () => {
  it("counts the providers of each category and leaves out the ones it could not load", async () => {
    const repository: ProviderRepository = {
      findByCategory: vi.fn((categoryId: number) => {
        if (categoryId === 3) return Promise.reject(new Error("down"));
        return Promise.resolve(categoryId === 1 ? [provider(1), provider(2)] : []);
      }),
    };

    const counts = await countAvailableProviders(repository, [
      { id: 1, name: "Plomería" },
      { id: 2, name: "Gas" },
      { id: 3, name: "Pintura" },
    ]);

    expect(counts).toEqual({ 1: 2, 2: 0 });
  });
});
