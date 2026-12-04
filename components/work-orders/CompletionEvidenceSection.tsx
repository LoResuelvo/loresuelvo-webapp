"use client";

import { t } from "@/infrastructure/i18n/translations";
import { formatDateTime } from "@/lib/date/date-utils";
import { ImageGalleryPreview } from "@/components/messaging/proposals/ImageGalleryPreview";
import type { CompletionReportDetail } from "@/domain/work-order/types";
import { CheckCircle2 } from "lucide-react";

interface CompletionEvidenceSectionProps {
  report: CompletionReportDetail;
}

export function CompletionEvidenceSection({ report }: CompletionEvidenceSectionProps) {
  const galleryImages = (report.images || []).map((img) => ({
    id: img.fileId,
    url: img.url,
    originalName: img.originalName,
  }));

  return (
    <section
      data-testid="completion-evidence-section"
      aria-label={t.workOrderDetail.evidenceSectionTitle}
      className="space-y-4 border-t border-brand-line pt-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h4 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-secondary" aria-hidden="true" />
          {t.workOrderDetail.evidenceSectionTitle}
        </h4>
        {report.reportedOn && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {formatDateTime(report.reportedOn)}
          </span>
        )}
      </div>

      {report.description && (
        <div className="space-y-1">
          <h4 className="text-caption font-medium text-muted-foreground">
            {t.workOrderDetail.deliveryDescriptionLabel}
          </h4>
          <p className="text-body text-foreground leading-relaxed whitespace-pre-wrap">
            {report.description}
          </p>
        </div>
      )}

      {galleryImages.length > 0 && (
        <ImageGalleryPreview
          images={galleryImages}
          label={t.workOrderCompletion.evidenceImagesLabel}
        />
      )}
    </section>
  );
}
