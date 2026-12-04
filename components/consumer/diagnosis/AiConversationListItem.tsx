import { Wrench } from "lucide-react";
import { t } from "@/infrastructure/i18n/translations";
import type { AiConversationContact } from "@/domain/messaging/types";
import { cn } from "@/lib/utils";

interface AiConversationListItemProps {
  conversation: AiConversationContact;
  isSelected: boolean;
  onClick: (conversationId: string) => void;
}

export function AiConversationListItem({ conversation, isSelected, onClick }: AiConversationListItemProps) {
  return (
    <div role="listitem">
      <button
        type="button"
        data-testid="contact-item"
        onClick={() => onClick(conversation.id)}
        aria-current={isSelected ? "true" : undefined}
        className={cn(
          "chat-list-item flex w-full min-w-0 items-center gap-3 border-b border-border p-4 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary",
          isSelected && "bg-brand-secondary/10"
        )}
      >
        <span
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-neutral text-brand-primary"
          aria-label={t.aiDiagnosis.conversationIconLabel}
          role="img"
        >
          <Wrench className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <p
              data-testid="consumer-name"
              className="min-w-0 flex-1 truncate text-body font-semibold text-brand-primary"
            >
              {conversation.title}
            </p>
            <p data-testid="last-message-at" className="shrink-0 whitespace-nowrap text-caption text-muted-foreground/70">
              {conversation.lastMessageAt}
            </p>
          </div>
          <p data-testid="last-message" className="min-w-0 truncate text-small text-muted-foreground">
            {conversation.lastMessage || t.aiDiagnosis.noMessages}
          </p>
        </div>
      </button>
    </div>
  );
}
