"use client";

import { useState } from "react";
import Sidebar from "@/components/consumer/Sidebar";
import ConsumerHeader from "@/components/consumer/home/ConsumerHeader";
import ConsumerMessagesView from "@/components/consumer/messages/ConsumerMessagesView";
import ChatPanel from "@/components/messaging/chat/ChatPanel";
import ChatHeader from "@/components/messaging/chat/ChatHeader";
import MessagesList from "@/components/messaging/chat/MessagesList";
import MessageInput from "@/components/messaging/chat/MessageInput";
import { providerProfileHref } from "@/lib/provider-profile-origin";
import ResizableContactsSidebar from "@/components/messaging/contacts/ResizableContactsSidebar";
import ServiceProposalDetailModal from "@/components/messaging/proposals/ServiceProposalDetailModal";
import { AuthSession } from "@/infrastructure/auth/types";
import { ConsumerConversationContact as ConversationContact, ServiceProposalSummary } from "@/domain/messaging/types";
import { useConsumerMessages, type ConversationJobRequest } from "./useConsumerMessages";
import type { PreloadedConversation } from "@/components/messaging/preloaded-conversation";
import { Button } from "@/components/ui/button";
import { t } from "@/infrastructure/i18n/translations";

interface ConsumerMessagesClientProps {
  session: AuthSession | null;
  contacts?: ConversationContact[];
  myUserId: string;
  preloadedConversation?: PreloadedConversation<ConversationJobRequest>;
}

export default function ConsumerMessagesClient({ session, contacts = [], myUserId, preloadedConversation }: ConsumerMessagesClientProps) {
  const {
    messageInput,
    setMessageInput,
    attachedFiles,
    setAttachedFiles,
    isSending,
    expandedMessages,
    messagesEndRef,
    inputRef,
    activeJobRequest,
    activeServiceProposal,
    relatedDataError,
    retryRelatedData,
    isConversationPending,
    selectedContact,
    selectedProviderId,
    toggleMessageExpanded,
    handleSendMessage,
    handleSendAudio,
    handleSendVideo,
    handleContactClick,
    viewMessages,
    contactsWithUnread,
  } = useConsumerMessages(session, contacts, myUserId, preloadedConversation);

  const [selectedProposalModal, setSelectedProposalModal] = useState<ServiceProposalSummary | null>(null);

  return (
    <div className="h-screen flex overflow-hidden bg-brand-neutral/30 font-sans text-brand-primary">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ConsumerHeader session={session} />
        <ConsumerMessagesView
          isChatActive={!!selectedProviderId}
          sidebar={
            <ResizableContactsSidebar
              contacts={contactsWithUnread}
              selectedProviderId={selectedProviderId}
              onContactClick={handleContactClick}
              className={selectedProviderId ? "hidden md:flex" : "flex"}
            />
          }
          chat={
            selectedContact ? (
              <ChatPanel
                header={
                  <ChatHeader
                    contact={{
                      name: selectedContact.providerName,
                      surname: selectedContact.providerSurname,
                      photoUrl: selectedContact.profilePhotoUrl,
                      profileHref: providerProfileHref(selectedContact.providerId, { kind: "chat" }),
                    }}
                    conversationState={{
                      pending: isConversationPending,
                    }}
                    jobRequest={activeJobRequest}
                    serviceProposal={activeServiceProposal || undefined}
                    actions={{
                      onOpenProposal: activeServiceProposal
                        ? () => setSelectedProposalModal(activeServiceProposal)
                        : undefined,
                    }}
                  />
                }
                footer={
                  <MessageInput
                    key={selectedContact.id}
                    ref={inputRef}
                    value={messageInput}
                    onChange={setMessageInput}
                    onSend={handleSendMessage}
                    onSendAudio={handleSendAudio}
                    onSendVideo={handleSendVideo}
                    disabled={isSending}
                    attachedFiles={attachedFiles}
                    onAttachFiles={(files) => setAttachedFiles(prev => [...prev, ...files].slice(0, 5))}
                    onRemoveFile={(idx) => setAttachedFiles(prev => prev.filter((_, i) => i !== idx))}
                  />
                }
              >
                <>
                  {relatedDataError && (
                    <div
                      role="alert"
                      aria-live="assertive"
                      data-testid="related-data-refresh-error"
                      className="flex items-center justify-between gap-3 p-3 bg-brand-accent-soft border-b border-brand-accent/40 text-brand-accent-fg text-small"
                    >
                      <span>{t.notifications.refreshError.message}</span>
                      <Button size="sm" variant="brand" onClick={retryRelatedData}>
                        {t.notifications.refreshError.retry}
                      </Button>
                    </div>
                  )}
                  <MessagesList
                    messages={viewMessages}
                    myUserId={myUserId}
                    conversationId={selectedContact.id}
                    messagesEndRef={messagesEndRef}
                    pendingBanner={{
                      show: isConversationPending,
                    }}
                    expandState={{
                      expandedMessages,
                      onToggleExpand: toggleMessageExpanded,
                    }}
                    proposals={{
                      serviceProposal: activeServiceProposal || undefined,
                      onOpenProposal: (proposal) => setSelectedProposalModal(proposal),
                    }}
                  />
                </>
              </ChatPanel>
            ) : (
              <ChatPanel />
            )
          }
        />
      </div>

      {selectedProposalModal && (
        <ServiceProposalDetailModal
          proposal={selectedProposalModal}
          onClose={() => setSelectedProposalModal(null)}
        />
      )}
    </div>
  );
}

