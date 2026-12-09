"use client";

import { MapPin, Calendar } from "lucide-react";
import { ProviderWorkRequest } from "@/domain/provider/types";
import { Button } from "@/components/ui/button";
import { t } from "@/infrastructure/i18n/translations";
import { Modal } from "@/components/ui/modal";
import { DetailPanel } from "@/components/shared/DetailPanel";
import { ImageGalleryPreview } from "@/components/messaging/proposals/ImageGalleryPreview";
import { JobRequestDescription } from "@/components/messaging/JobRequestDescription";

interface RequestDetailModalProps {
  request: ProviderWorkRequest;
  onClose: () => void;
  onAccept: (requestId: string) => void;
  onReject: (requestId: string) => void;
  isAccepting?: boolean;
  acceptError?: string | null;
}

export default function RequestDetailModal({
  request,
  onClose,
  onAccept,
  onReject,
  isAccepting = false,
  acceptError = null,
}: RequestDetailModalProps) {
  const copy = t.providerHome.workRequestsSection.modal;
  const clientFirstName = request.clientName.trim().split(/\s+/)[0] ?? "";

  const footer = (
    <div className="p-6 pt-4 bg-brand-neutral/40 space-y-2">
      {acceptError && (
        <p role="alert" className="text-body text-destructive">{acceptError}</p>
      )}
      <Button
        variant="brand"
        size="action"
        type="button"
        disabled={isAccepting}
        onClick={() => onAccept(request.id)}
      >
        {isAccepting ? copy.accepting : copy.acceptBtn(clientFirstName)}
      </Button>
      <Button
        variant="ghost"
        type="button"
        disabled={isAccepting}
        className="w-full text-brand-danger hover:bg-badge-danger-bg hover:text-brand-danger"
        onClick={() => onReject(request.id)}
      >
        {copy.rejectBtn}
      </Button>
    </div>
  );

  const hasDetails = Boolean(request.location || request.publishedAtLabel);

  return (
    <Modal
      open={true}
      onClose={onClose}
      title={copy.title}
      closeLabel={copy.closeLabel}
      footer={footer}
    >
      <DetailPanel
        initials={request.clientName.charAt(0)}
        name={request.clientName}
        nameExtra={
          hasDetails ? (
            <div className="mt-2 space-y-1">
              {request.location && (
                <p data-field="location" className="flex items-center gap-2 text-body text-muted-foreground">
                  <MapPin className="h-4 w-4 text-muted-foreground/70" aria-hidden="true" />
                  {request.location}
                </p>
              )}
              {request.publishedAtLabel && (
                <p data-field="published-at" className="flex items-center gap-2 text-body text-muted-foreground">
                  <Calendar className="h-4 w-4 text-muted-foreground/70" aria-hidden="true" />
                  {request.publishedAtLabel}
                </p>
              )}
            </div>
          ) : undefined
        }
        title={request.problemTitle}
      >
        <JobRequestDescription label={copy.descriptionLabel} description={request.description} />
        <ImageGalleryPreview
          images={request.images}
          label={copy.imagesLabel}
        />
      </DetailPanel>
    </Modal>
  );
}