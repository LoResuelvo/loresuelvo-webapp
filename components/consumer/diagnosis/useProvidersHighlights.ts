import { useEffect, useState } from "react";
import type { ProviderHighlights } from "@/domain/provider/provider-highlights";
import { getProvidersHighlightsAction } from "@/app/consumidor/mensajes-ia/actions";

export function useProvidersHighlights(providerIds: readonly number[]): Record<number, ProviderHighlights> {
  const [highlights, setHighlights] = useState<Record<number, ProviderHighlights>>({});
  const idsKey = providerIds.join(",");

  useEffect(() => {
    if (!idsKey) return;
    let active = true;
    getProvidersHighlightsAction(idsKey.split(",").map(Number))
      .then((loaded) => {
        if (active) setHighlights(loaded);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [idsKey]);

  return highlights;
}
