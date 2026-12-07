"use client";

import { AlertCircle, Loader2, MessageSquare } from "lucide-react";
import MessageBubble from "@/components/messaging/chat/MessageBubble";
import { Button } from "@/components/ui/button";
import { RecommendedProvidersList } from "./RecommendedProvidersList";
import { AssistantMessageBubble } from "./AssistantMessageBubble";
import { t } from "@/infrastructure/i18n/translations";
import { useSmartScroll } from "@/hooks/useSmartScroll";
import type { AiMessage } from "@/infrastructure/storage/ai-chat-storage";
import { cn } from "@/lib/utils";

export interface AiChatMessagesAreaProps {
  messages: AiMessage[];
  userId: string;
  isInitialized?: boolean;
  isLoadingMessages?: boolean;
  isProcessing?: boolean;
  chatError?: string | null;
  onRetry?: () => void;
  onContactProvider?: (providerId: number) => Promise<void>;
  conversationId?: string | null;
  className?: string;
}

export function AiChatMessagesArea({
  messages,
  userId,
  isInitialized = true,
  isLoadingMessages = false,
  isProcessing = false,
  chatError = null,
  onRetry,
  onContactProvider,
  conversationId,
  className,
}: AiChatMessagesAreaProps) {
  const { containerRef, endRef } = useSmartScroll([messages, isProcessing, chatError]);

  return (
    <div
      ref={containerRef}
      className={cn("flex-1 p-6 overflow-y-auto flex flex-col gap-4 relative", className)}
    >
      {!isInitialized ? null : messages.length === 0 && isLoadingMessages ? (
        <div className="flex flex-1 items-center justify-center text-center mt-4" role="status" aria-live="polite">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 text-brand-primary animate-spin" aria-hidden="true" />
            <p className="text-body text-muted-foreground">{t.aiDiagnosis.loadingMessages}</p>
          </div>
        </div>
      ) : !isInitialized || messages.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-center mt-4">
          <div>
            <MessageSquare className="w-14 h-14 text-muted-foreground/50 mx-auto mb-4" aria-hidden="true" />
            <h1 className="text-title font-bold text-brand-primary">
              {t.aiDiagnosis.chatTitle}
            </h1>
            <p className="mt-2 text-body text-muted-foreground">
              {t.aiDiagnosis.chatDescription}
            </p>
          </div>
        </div>
      ) : (
        messages.map((msg) => (
          <div key={msg.id} className="flex flex-col gap-4">
            {msg.senderId === userId ? (
              <MessageBubble
                id={msg.id}
                content={msg.content}
                sentAt={msg.sentAt}
                isExpanded={false}
                showExpandButton={false}
                onToggleExpand={() => undefined}
                isOwnMessage
                images={msg.images}
              />
            ) : (
              <AssistantMessageBubble
                id={msg.id}
                content={msg.content}
                sentAt={msg.sentAt}
                images={msg.images}
              />
            )}
            {(msg.diagnosisCompleted || msg.assessment) && onContactProvider && (
              <div className="mt-0 mb-0 w-full max-w-2xl self-start">
                <RecommendedProvidersList
                  providers={msg.recommendedProviders}
                  diagnosisCompleted={msg.diagnosisCompleted}
                  assessment={msg.assessment}
                  onContactProvider={onContactProvider}
                  conversationId={conversationId}
                  className="mt-0"
                />
              </div>
            )}
          </div>
        ))
      )}

      {isProcessing && (
        <div
          role="status"
          aria-label="Asistente escribiendo"
          className="flex justify-start"
        >
          <div className="rounded-lg bg-white border border-border rounded-tl-sm px-4 py-3 flex items-center gap-2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span className="text-small">{t.aiDiagnosis.assistantTyping}</span>
          </div>
        </div>
      )}

      {chatError !== null && (
        <div
          role="alert"
          className="flex justify-start"
        >
          <div className="rounded-lg bg-badge-danger-bg border border-destructive/25 rounded-tl-sm px-4 py-3 flex flex-col gap-2 max-w-md">
            <div className="flex items-center gap-2 text-badge-danger-fg">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
              <span className="text-body font-medium">{chatError}</span>
            </div>
            {onRetry && (
              <Button
                variant="link"
                type="button"
                onClick={onRetry}
                className="self-start text-small font-semibold text-badge-danger-fg hover:text-badge-danger-fg underline underline-offset-2 p-0 h-auto"
              >
                {t.aiDiagnosis.retry}
              </Button>
            )}
          </div>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}
