import { ROUTES } from "@/lib/routes";

export type ProviderProfileOrigin =
  | { readonly kind: "search"; readonly categoryId?: number }
  | { readonly kind: "chat" }
  | { readonly kind: "assistant"; readonly conversationId: string };

export interface ProviderProfileQuery {
  readonly category_id?: string;
  readonly desde?: string;
  readonly consulta?: string;
}

const ORIGIN_PARAM = "desde";
const CONVERSATION_PARAM = "consulta";
const CATEGORY_PARAM = "category_id";

function positiveInteger(value: string | undefined): number | undefined {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function providerProfileHref(providerId: number | string, origin: ProviderProfileOrigin): string {
  const params = new URLSearchParams();
  if (origin.kind === "chat") {
    params.set(ORIGIN_PARAM, "chat");
  } else if (origin.kind === "assistant") {
    params.set(ORIGIN_PARAM, "asistente");
    params.set(CONVERSATION_PARAM, origin.conversationId);
  } else if (origin.categoryId !== undefined) {
    params.set(CATEGORY_PARAM, String(origin.categoryId));
  }
  const query = params.toString();
  return query ? `${ROUTES.consumer.providerProfile(providerId)}?${query}` : ROUTES.consumer.providerProfile(providerId);
}

export function parseProviderProfileOrigin(query: ProviderProfileQuery): ProviderProfileOrigin {
  if (query.desde === "chat") return { kind: "chat" };
  const conversationId = positiveInteger(query.consulta);
  if (query.desde === "asistente" && conversationId !== undefined) {
    return { kind: "assistant", conversationId: String(conversationId) };
  }
  return { kind: "search", categoryId: positiveInteger(query.category_id) };
}

export function providerProfileReturnHref(
  providerId: number,
  origin: ProviderProfileOrigin,
  providerCategoryId?: number,
): string {
  if (origin.kind === "chat") return `${ROUTES.consumer.messages}?provider_id=${providerId}`;
  if (origin.kind === "assistant") return `${ROUTES.consumer.aiMessages}?id=${origin.conversationId}`;
  const categoryId = origin.categoryId ?? providerCategoryId;
  return categoryId ? `${ROUTES.consumer.buscar}?category_id=${categoryId}` : ROUTES.consumer.buscar;
}
