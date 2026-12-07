"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import JobRequestPanel from "@/components/messaging/JobRequestPanel";
import { Avatar } from "@/components/ui/avatar";
import { t } from "@/infrastructure/i18n/translations";
import type { JobRequestInfo, ServiceProposalSummary } from "@/domain/messaging/types";
import ChatHeaderActions from "./ChatHeaderActions";
import { HiringStatusLine } from "./HiringStatusLine";
import { getInitials } from "@/lib/text/text-utils";

export interface ChatHeaderContact {
  name: string;
  surname?: string;
  photoUrl?: string;
  role?: string;
  profileHref?: string;
}

export interface ChatHeaderConversationState {
  pending?: boolean;
  isProvider?: boolean;
}

export interface ChatHeaderActionsHandlers {
  onAccept?: () => void;
  onOpenProposal?: () => void;
  onCreateProposal?: () => void;
}

export interface ChatHeaderProps {
  contact: ChatHeaderContact;
  conversationState?: ChatHeaderConversationState;
  jobRequest?: JobRequestInfo | null;
  serviceProposal?: ServiceProposalSummary | null;
  actions?: ChatHeaderActionsHandlers;
}

function ContactIdentity({ contact, fullName }: { contact: ChatHeaderContact; fullName: string }) {
  const avatar = (
    <Avatar
      src={contact.photoUrl}
      alt={`${t.messaging.photoAlt} ${contact.name}`}
      name={fullName}
      initials={getInitials(fullName)}
      size="sm"
      imgTestId="chat-header-profile-photo"
      fallbackTestId="chat-header-profile-photo-fallback"
    />
  );
  if (!contact.profileHref) return avatar;
  return (
    <Link href={contact.profileHref} tabIndex={-1} aria-hidden="true" className="shrink-0 rounded-full">
      {avatar}
    </Link>
  );
}

export default function ChatHeader({
  contact,
  conversationState,
  jobRequest,
  serviceProposal,
  actions,
}: ChatHeaderProps) {
  const [showPanel, setShowPanel] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const handleBack = () => {
    router.push(pathname);
  };

  const pending = conversationState?.pending ?? false;
  const fullName = [contact.name, contact.surname].filter(Boolean).join(" ");

  return (
    <>
      <div className="border-b border-border bg-white flex-shrink-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 md:h-16 md:flex-nowrap md:gap-4 md:px-6 md:py-0">
          <button
            onClick={handleBack}
            className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-brand-primary transition-colors"
            aria-label="Volver a la lista"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <ContactIdentity contact={contact} fullName={fullName} />
          <div className="flex-1 min-w-0">
            {contact.profileHref ? (
              <Link
                href={contact.profileHref}
                aria-label={t.messaging.viewContactProfile(fullName)}
                className="block truncate rounded-sm text-body-lg font-semibold text-brand-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
              >
                {fullName}
              </Link>
            ) : (
              <p className="truncate text-body-lg font-semibold text-brand-primary">
                {fullName}
              </p>
            )}
            {pending ? (
              <p className="text-body-sm text-brand-accent-fg">{t.messaging.waitingAcceptance}</p>
            ) : serviceProposal ? (
              <HiringStatusLine proposal={serviceProposal} isProvider={conversationState?.isProvider ?? false} />
            ) : null}
          </div>

          <div className="flex w-full flex-wrap gap-2 empty:hidden md:w-auto md:flex-nowrap">
            <ChatHeaderActions
              conversationState={conversationState}
              jobRequest={jobRequest}
              serviceProposal={serviceProposal}
              actions={{
                onAccept: actions?.onAccept,
                onViewJobRequest: () => setShowPanel(true),
                onOpenProposal: actions?.onOpenProposal,
                onCreateProposal: actions?.onCreateProposal,
              }}
            />
          </div>
        </div>
      </div>

      {showPanel && jobRequest && (
        <JobRequestPanel
          jobRequest={{
            title: jobRequest.title,
            description: jobRequest.description,
            serviceAddress: jobRequest.serviceAddress,
            createdOn: jobRequest.createdOn,
            providerName: jobRequest.providerName ?? contact.name,
            providerSurname: jobRequest.providerSurname ?? contact.surname,
            providerProfilePhotoUrl: jobRequest.providerProfilePhotoUrl ?? contact.photoUrl,
            images: jobRequest.images,
          }}
          onClose={() => setShowPanel(false)}
        />
      )}
    </>
  );
}
