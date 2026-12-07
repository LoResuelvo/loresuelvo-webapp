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
          "chat-list-item flex w-full min-w-0 flex-col items-stretch gap-1 border-b border-border p-4 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary",
          isSelected && "bg-brand-secondary/10"
        )}
      >
        <div className="flex min-w-0 items-start justify-between gap-2">
          <p data-testid="consumer-name" className="line-clamp-2 min-w-0 flex-1 break-words text-body font-semibold text-brand-primary">
            {conversation.title}
          </p>
          <p data-testid="last-message-at" className="shrink-0 whitespace-nowrap pt-0.5 text-small text-muted-foreground">
            {conversation.lastMessageAt}
          </p>
        </div>
        <p data-testid="last-message" className="min-w-0 truncate text-body-sm text-muted-foreground">
          {conversation.lastMessage || t.aiDiagnosis.noMessages}
        </p>
      </button>
    </div>
  );
}
