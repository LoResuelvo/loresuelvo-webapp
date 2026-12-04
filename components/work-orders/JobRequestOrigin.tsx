import { ChevronRight, ImageIcon } from "lucide-react";
import { t } from "@/infrastructure/i18n/translations";
import type { JobRequestSummary } from "@/ports/messaging/job-request-repository";
import { ImageGalleryPreview } from "@/components/messaging/proposals/ImageGalleryPreview";
import { formatJobRequestCreatedDate } from "@/components/messaging/job-request-formatters";
import { ExpandableText } from "./ExpandableText";

interface JobRequestOriginProps {
  jobRequest: JobRequestSummary;
}

export function JobRequestOrigin({ jobRequest }: JobRequestOriginProps) {
  const requestedOn = formatJobRequestCreatedDate(jobRequest.createdOn);
  const photoCount = jobRequest.images.length;

  return (
    <details data-testid="job-request-origin" className="group border-t border-brand-line pt-3">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md py-1 text-body-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
        <ChevronRight
          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
          aria-hidden="true"
        />
        <span className="shrink-0 font-medium text-foreground">{t.workOrderDetail.requestTitle}</span>
        <span aria-hidden="true" className="text-muted-foreground group-open:invisible">·</span>
        <span className="min-w-0 flex-1 truncate text-muted-foreground group-open:invisible">{jobRequest.title}</span>
        {photoCount > 0 && (
          <span className="flex shrink-0 items-center gap-1 text-caption text-muted-foreground">
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {t.workOrderDetail.requestPhotosCount(photoCount)}
          </span>
        )}
        {requestedOn && <span className="hidden shrink-0 text-caption text-muted-foreground sm:inline">{requestedOn}</span>}
      </summary>

      <div className="space-y-3 pb-1 pl-6 pt-2">
        <div>
          <p className="text-body font-semibold text-foreground">{jobRequest.title}</p>
          {jobRequest.description && (
            <ExpandableText text={jobRequest.description} className="mt-1 text-body-sm leading-relaxed text-muted-foreground" />
          )}
        </div>
        <ImageGalleryPreview images={jobRequest.images} label={t.workOrderDetail.requestPhotos} />
      </div>
    </details>
  );
}
