import { useEffect, useState } from "react";
import type { ProviderHighlights } from "@/domain/provider/provider-highlights";
import { getProvidersHighlightsAction } from "@/app/consumidor/mensajes-ia/actions";

interface LoadedHighlights {
  readonly idsKey: string;
  readonly highlights: Record<number, ProviderHighlights>;
}

export function useProvidersHighlights(providerIds: readonly number[]) {
  const [loaded, setLoaded] = useState<LoadedHighlights | null>(null);
  const idsKey = providerIds.join(",");

  useEffect(() => {
    if (!idsKey) return;
    let active = true;
    getProvidersHighlightsAction(idsKey.split(",").map(Number))
      .catch(() => ({}))
      .then((highlights) => {
        if (active) setLoaded({ idsKey, highlights });
      });
    return () => {
      active = false;
    };
  }, [idsKey]);

  const isLoaded = loaded?.idsKey === idsKey;
  return { highlights: isLoaded ? loaded.highlights : {}, isLoaded };
}
