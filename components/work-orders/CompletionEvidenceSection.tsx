"use client";

import { ChevronRight } from "lucide-react";
import { t } from "@/infrastructure/i18n/translations";
import { formatRelativeDateTime } from "@/lib/date/date-utils";
import { ImageGalleryPreview } from "@/components/messaging/proposals/ImageGalleryPreview";
import type { CompletionReportDetail } from "@/domain/work-order/types";

interface CompletionEvidenceSectionProps {
  report: CompletionReportDetail;
  defaultOpen?: boolean;
}

export function CompletionEvidenceSection({ report, defaultOpen = false }: CompletionEvidenceSectionProps) {
  const images = (report.images ?? []).map((image) => ({
    id: image.fileId,
    url: image.url,
    originalName: image.originalName,
  }));
  const reportedOn = report.reportedOn ? formatRelativeDateTime(report.reportedOn) : "";

  return (
    <details
      data-testid="completion-evidence-section"
      open={defaultOpen}
      className="group border-t border-brand-line pt-3"
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md py-1 text-body-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
        <ChevronRight
          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1 font-medium text-foreground">{t.workOrderDetail.completionTitle}</span>
        {reportedOn && <span className="hidden shrink-0 text-caption text-muted-foreground sm:inline">{reportedOn}</span>}
      </summary>

      <div className="space-y-3 pb-1 pl-6 pt-2">
        {report.description && (
          <p className="whitespace-pre-wrap text-body leading-relaxed text-foreground">{report.description}</p>
        )}
        <ImageGalleryPreview images={images} label={t.workOrderDetail.completionPhotos} />
      </div>
    </details>
  );
}
