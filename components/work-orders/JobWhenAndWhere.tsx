import { CalendarDays, MapPin, Navigation } from "lucide-react";
import { Duration } from "@/domain/shared/Duration";
import type { ServiceAddress } from "@/domain/messaging/types";
import { t } from "@/infrastructure/i18n/translations";
import { formatCompactDateTime } from "@/lib/date/date-utils";
import { formatJobRequestAddress, jobRequestMapsUrl } from "@/components/messaging/job-request-formatters";

interface JobWhenAndWhereProps {
  scheduledOn: string;
  estimatedDurationMinutes?: number;
  address?: ServiceAddress;
  isAddressLoading: boolean;
  hasAddressError: boolean;
}

export function JobWhenAndWhere({
  scheduledOn,
  estimatedDurationMinutes,
  address,
  isAddressLoading,
  hasAddressError,
}: JobWhenAndWhereProps) {
  const duration = Duration.format(estimatedDurationMinutes);
  const formattedAddress = formatJobRequestAddress(address);
  const mapsUrl = jobRequestMapsUrl(address);

  return (
    <dl className="grid gap-3 rounded-lg bg-brand-neutral px-4 py-3 sm:grid-cols-[auto_1fr] sm:gap-x-4">
      <dt className="flex items-center gap-2 text-caption font-medium text-muted-foreground">
        <CalendarDays className="h-4 w-4" aria-hidden="true" />
        {t.workOrderDetail.whenLabel}
      </dt>
      <dd className="text-body font-medium text-foreground tabular-nums">
        <span>{formatCompactDateTime(scheduledOn)}</span>
        {duration && (
          <>
            <span aria-hidden="true"> · </span>
            <span data-testid="work-order-duration-info">{duration}</span>
          </>
        )}
      </dd>

      <dt className="flex items-center gap-2 text-caption font-medium text-muted-foreground">
        <MapPin className="h-4 w-4" aria-hidden="true" />
        {t.workOrderDetail.whereLabel}
      </dt>
      <dd data-testid="job-address" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body text-foreground">
        {isAddressLoading ? (
          <span className="text-muted-foreground">{t.workOrderDetail.addressLoading}</span>
        ) : hasAddressError ? (
          <span className="text-muted-foreground">{t.workOrderDetail.addressUnavailable}</span>
        ) : (
          <>
            <span className="font-medium">{formattedAddress}</span>
            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.workOrderDetail.directionsLabel(formattedAddress)}
                className="inline-flex items-center gap-1 text-small font-medium text-brand-secondary underline-offset-2 hover:underline"
              >
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                {t.workOrderDetail.directions}
              </a>
            )}
          </>
        )}
      </dd>
    </dl>
  );
}
