import { providerHighlights, type ProviderHighlights } from "@/domain/provider/provider-highlights";
import type { ProviderProfileRepository } from "@/ports/consumer/provider-profile-repository";

export async function getProvidersHighlights(
  repository: ProviderProfileRepository,
  providerIds: readonly number[],
): Promise<Record<number, ProviderHighlights>> {
  const results = await Promise.allSettled(providerIds.map((id) => repository.getById(id)));
  return Object.fromEntries(
    results.flatMap((result, index) =>
      result.status === "fulfilled" ? [[providerIds[index], providerHighlights(result.value)]] : [],
    ),
  );
}
