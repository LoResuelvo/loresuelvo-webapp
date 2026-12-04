import Image from "next/image";
import { t } from "@/infrastructure/i18n/translations";
import { AssistantMessageContent } from "./AssistantMessageContent";

interface AssistantMessageBubbleProps {
  id: string;
  content?: string;
  sentAt: string;
  images?: { id: string; url: string; originalName: string }[];
}

export function AssistantMessageBubble({ id, content, sentAt, images }: AssistantMessageBubbleProps) {
  return (
    <div className="flex justify-start">
      <div
        data-testid={`message-bubble-${id}`}
        data-message-type="recibido"
        className="w-fit max-w-[65ch] rounded-lg rounded-tl-sm border border-border bg-white px-4 py-3 text-brand-primary"
      >
        {images && images.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {images.map((img) => (
              <div
                key={img.id}
                className="relative h-32 w-32 overflow-hidden rounded-md border border-border bg-muted"
              >
                <Image
                  src={img.url}
                  alt={`${t.messaging.attachedImage} ${img.originalName}`}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            ))}
          </div>
        )}
        {content && <AssistantMessageContent content={content} />}
        <p className="mt-2 text-caption text-muted-foreground/70">{sentAt}</p>
      </div>
    </div>
  );
}
