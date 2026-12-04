import type { ServiceAddress } from "@/domain/messaging/types";
import { t } from "@/infrastructure/i18n/translations";
import { formatRelativeDateTime } from "@/lib/date/date-utils";

export function formatJobRequestAddress(address?: ServiceAddress | null): string {
  if (!address) return t.requestDetails.addressPending;

  const street = [address.street, address.streetNumber].filter(Boolean).join(" ").trim();
  const details = [
    address.floor && `${t.requestDetails.floorLabel} ${address.floor}`,
    address.unit && `${t.requestDetails.unitLabel} ${address.unit}`,
  ].filter(Boolean);
  const formattedAddress = [street, ...details].filter(Boolean).join(", ");

  return formattedAddress || t.requestDetails.addressPending;
}

/** "Hoy, 08:40", "Ayer, 19:15" or "24/10/2026" in Argentina time. */
export function formatJobRequestCreatedDate(createdOn?: string | null): string | undefined {
  return formatRelativeDateTime(createdOn) || undefined;
}

export function jobRequestMapsUrl(address?: ServiceAddress | null): string | null {
  const street = [address?.street, address?.streetNumber].filter(Boolean).join(" ").trim();
  if (!street) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${street}, Argentina`)}`;
}
