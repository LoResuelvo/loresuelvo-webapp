"use client";

import { t } from "@/infrastructure/i18n/translations";
import { Modal } from "@/components/ui/modal";
import { Avatar } from "@/components/ui/avatar";
import { CalendarDays, MapPin } from "lucide-react";
import type { MessageImage, ServiceAddress } from "@/domain/messaging/types";
import { ImageGalleryPreview } from "@/components/messaging/proposals/ImageGalleryPreview";
import { JobRequestDescription } from "@/components/messaging/JobRequestDescription";
import {
  formatJobRequestAddress,
  formatJobRequestCreatedDate,
} from "@/components/messaging/job-request-formatters";

export interface JobRequestPanelInfo {
  title: string;
  description: string;
  serviceAddress?: ServiceAddress;
  createdOn?: string;
  providerName?: string;
  providerSurname?: string;
  providerProfilePhotoUrl?: string;
  images?: MessageImage[];
}

interface JobRequestPanelProps {
  jobRequest: JobRequestPanelInfo;
  onClose: () => void;
}

export default function JobRequestPanel({ jobRequest, onClose }: JobRequestPanelProps) {
  const initials = jobRequest.providerName
    ? jobRequest.providerName.charAt(0).toUpperCase()
    : "P";
  const createdDate = formatJobRequestCreatedDate(jobRequest.createdOn);

  return (
    <Modal
      open={true}
      onClose={onClose}
      title={t.messaging.jobRequestPanel.title}
      closeLabel={t.messaging.jobRequestPanel.closeLabel}
    >
      <div className="p-6 space-y-5">
        <div className="flex items-start gap-4 pb-5 border-b border-brand-line">
          <Avatar
            src={jobRequest.providerProfilePhotoUrl}
            initials={initials}
            alt={`${t.messaging.photoAlt} ${jobRequest.providerName ?? ""}`}
            size="lg"
          />
          <div className="flex-1 min-w-0 pt-1">
            <p className="text-subtitle font-semibold text-foreground">
              {jobRequest.providerName ? `${jobRequest.providerName} ${jobRequest.providerSurname}` : ""}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-title font-bold text-brand-primary leading-tight">
            {jobRequest.title}
          </h3>

          <div className="space-y-3 rounded-md bg-brand-neutral/40 p-4">
            <div>
              <span className="text-caption font-medium text-muted-foreground">
                {t.requestDetails.addressLabel}
              </span>
              <p
                data-testid="job-request-address"
                className="mt-1 flex items-start gap-2 text-body text-foreground"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
                {formatJobRequestAddress(jobRequest.serviceAddress)}
              </p>
            </div>
            {createdDate && (
              <div>
                <span className="text-caption font-medium text-muted-foreground">
                  {t.requestDetails.createdOnLabel}
                </span>
                <p
                  data-testid="job-request-created-date"
                  className="mt-1 flex items-center gap-2 text-body text-foreground"
                >
                  <CalendarDays className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
                  {createdDate}
                </p>
              </div>
            )}
          </div>

          <JobRequestDescription
            label={t.messaging.jobRequestPanel.descriptionLabel}
            description={jobRequest.description}
            testId="job-request-description"
          />

          <ImageGalleryPreview
            images={jobRequest.images}
            label={t.messaging.jobRequestPanel.imagesLabel}
          />
        </div>
      </div>
    </Modal>
  );
}

