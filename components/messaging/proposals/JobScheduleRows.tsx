import { CalendarDays, Clock } from "lucide-react";
import { describeJobSchedule } from "@/lib/date/job-schedule";
import { cn } from "@/lib/utils";

interface JobScheduleRowsProps {
  scheduledOn: string;
  durationMinutes?: number;
  showDuration?: boolean;
  className?: string;
  testId?: string;
}

export function JobScheduleRows({ scheduledOn, durationMinutes, showDuration = false, className, testId }: JobScheduleRowsProps) {
  const schedule = describeJobSchedule(scheduledOn, durationMinutes);

  return (
    <div data-testid={testId} className={cn("space-y-1 text-body text-foreground", className)}>
      <p className="flex items-center gap-2">
        <CalendarDays className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        {schedule.day}
      </p>
      <p className="flex items-center gap-2 tabular-nums">
        <Clock className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        {schedule.hours}
      </p>
      {showDuration && schedule.duration && (
        <p data-testid="proposal-duration-info" className="pl-6 text-small text-muted-foreground">
          {schedule.duration}
        </p>
      )}
    </div>
  );
}
