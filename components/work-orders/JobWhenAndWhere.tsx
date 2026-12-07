import { CalendarDays, MapPin, Navigation } from "lucide-react";
import type { ServiceAddress } from "@/domain/messaging/types";
import { t } from "@/infrastructure/i18n/translations";
import { describeJobSchedule } from "@/lib/date/job-schedule";
import { formatJobRequestAddress, jobRequestMapsUrl } from "@/components/messaging/job-request-formatters";

interface JobWhenAndWhereProps {
  scheduledOn: string;
  estimatedDurationMinutes?: number;
  address?: ServiceAddress;
  isAddressLoading: boolean;
  hasAddressError: boolean;
  showDirections: boolean;
}

function SectionLabel({ icon: Icon, children }: { icon: typeof CalendarDays; children: string }) {
  return (
    <h4 className="flex items-center gap-2 text-small font-medium text-muted-foreground">
      <Icon className="h-4 w-4" aria-hidden="true" />
      {children}
    </h4>
  );
}

export function JobWhenAndWhere({
  scheduledOn,
  estimatedDurationMinutes,
  address,
  isAddressLoading,
  hasAddressError,
  showDirections,
}: JobWhenAndWhereProps) {
  const schedule = describeJobSchedule(scheduledOn, estimatedDurationMinutes);
  const formattedAddress = formatJobRequestAddress(address);
  const mapsUrl = showDirections ? jobRequestMapsUrl(address) : null;

  return (
    <div className="grid gap-5 border-y border-brand-line py-4 sm:grid-cols-2">
      <section className="space-y-1">
        <SectionLabel icon={CalendarDays}>{t.workOrderDetail.whenLabel}</SectionLabel>
        <p className="text-body-lg font-semibold text-foreground">{schedule.day}</p>
        <p className="text-body text-foreground tabular-nums">{schedule.hours}</p>
        {schedule.duration && (
          <p data-testid="work-order-duration-info" className="text-small text-muted-foreground">
            {schedule.duration}
          </p>
        )}
      </section>

      <section data-testid="job-address" className="space-y-1">
        <SectionLabel icon={MapPin}>{t.workOrderDetail.whereLabel}</SectionLabel>
        {isAddressLoading ? (
          <p className="text-body text-muted-foreground">{t.workOrderDetail.addressLoading}</p>
        ) : hasAddressError ? (
          <p className="text-body text-muted-foreground">{t.workOrderDetail.addressUnavailable}</p>
        ) : (
          <>
            <p className="text-body-lg font-semibold text-foreground">{formattedAddress}</p>
            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.workOrderDetail.directionsLabel(formattedAddress)}
                className="mt-1 inline-flex h-9 items-center gap-2 rounded-md border border-brand-line px-3 text-small font-semibold text-brand-primary hover:bg-brand-neutral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                {t.workOrderDetail.directions}
              </a>
            )}
          </>
        )}
      </section>
    </div>
  );
}
