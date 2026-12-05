import { Duration } from "@/domain/shared/Duration";
import { t } from "@/infrastructure/i18n/translations";
import { formatEndTime, formatLongDate, formatTime } from "./date-utils";

export interface JobSchedule {
  day: string;
  hours: string;
  duration: string;
}

export function describeJobSchedule(scheduledOn: string, durationMinutes?: number): JobSchedule {
  const start = formatTime(scheduledOn);
  const duration = Duration.format(durationMinutes);
  return {
    day: formatLongDate(scheduledOn),
    hours: durationMinutes
      ? t.workOrderDetail.hoursRange(start, formatEndTime(scheduledOn, durationMinutes))
      : t.workOrderDetail.startsAt(start),
    duration: duration ? t.workOrderDetail.approximateDuration(duration) : "",
  };
}
