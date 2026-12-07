import type { Category } from "@/domain/shared/types";
import type { ProviderRepository } from "@/ports/consumer/provider-repository";

export type AvailableProvidersByCategory = Record<number, number>;

export async function countAvailableProviders(
  providerRepository: ProviderRepository,
  categories: readonly Category[],
): Promise<AvailableProvidersByCategory> {
  const results = await Promise.allSettled(categories.map((category) => providerRepository.findByCategory(category.id)));
  return Object.fromEntries(
    results.flatMap((result, index) =>
      result.status === "fulfilled" ? [[categories[index].id, result.value.length]] : [],
    ),
  );
}
