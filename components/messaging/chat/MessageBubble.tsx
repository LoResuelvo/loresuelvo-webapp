import { Button } from "@/components/ui/button";
import { t } from "@/infrastructure/i18n/translations";
import Image from "next/image";
import { useState } from "react";
import { ImagePreviewModal } from "@/components/messaging/media/ImagePreviewModal";
import { AudioPlayer } from "@/components/messaging/media/AudioPlayer";
import { VideoPlayer } from "@/components/messaging/media/VideoPlayer";

interface MessageBubbleProps {
  id: string;
  content?: string;
  sentAt: string;
  isExpanded: boolean;
  showExpandButton: boolean;
  onToggleExpand: (id: string) => void;
  isOwnMessage?: boolean;
  images?: { id: string; url: string; originalName: string }[];
  audio?: { id: string; url: string; originalName: string; durationSeconds: number };
  video?: { id: string; url: string; originalName: string; durationSeconds: number; thumbnailUrl?: string };
}

export default function MessageBubble({
  id,
  content,
  sentAt,
  isExpanded,
  showExpandButton,
  onToggleExpand,
  isOwnMessage = true,
  images,
  audio,
  video,
}: MessageBubbleProps) {
  const [previewImage, setPreviewImage] = useState<{url: string, name: string} | null>(null);

  return (
    <div className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}>
      <div
        data-testid={`message-bubble-${id}`}
        data-message-type={isOwnMessage ? "propio" : "recibido"}
        className={`rounded-2xl p-4 max-w-md ${
          isOwnMessage
            ? "bg-brand-primary text-white rounded-tr-sm"
            : "bg-white text-brand-primary border border-border rounded-tl-sm"
        }`}
      >
        {images && images.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {images.map((img) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setPreviewImage({ url: img.url, name: img.originalName })}
                className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-lg overflow-hidden border border-white/20 bg-muted cursor-pointer block hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <Image
                  src={img.url}
                  alt={`${t.messaging.attachedImage} ${img.originalName}`}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </button>
            ))}
          </div>
        )}
        {audio && (
          <div className="mb-2" data-testid={`audio-message-${id}`}>
            <AudioPlayer
              src={audio.url}
              originalName={audio.originalName}
              durationSeconds={audio.durationSeconds}
              isOwnMessage={isOwnMessage}
            />
          </div>
        )}
        {video && (
          <div className="mb-2" data-testid={`video-message-${id}`}>
            <VideoPlayer
              src={video.url}
              originalName={video.originalName}
              durationSeconds={video.durationSeconds}
              thumbnailUrl={video.thumbnailUrl}
              isOwnMessage={isOwnMessage}
            />
          </div>
        )}
        {content && (
          <p className={`text-body whitespace-pre-wrap break-words ${!isExpanded && showExpandButton ? "line-clamp-5" : ""}`}>
            {content}
          </p>
        )}
        {showExpandButton && (
          <Button
            variant="ghost"
            onClick={() => onToggleExpand(id)}
            className={`text-caption mt-1 hover:underline p-0 h-auto hover:bg-transparent ${
              isOwnMessage ? "text-white/70 hover:text-white" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {isExpanded ? t.messaging.expandLess : t.messaging.expandMore}
          </Button>
        )}
        <p className={`text-caption mt-2 ${isOwnMessage ? "text-white/70" : "text-muted-foreground/70"}`}>{sentAt}</p>
      </div>
      
      <ImagePreviewModal
        open={previewImage !== null}
        onClose={() => setPreviewImage(null)}
        imageUrl={previewImage?.url ?? ""}
        altText={previewImage ? `${t.messaging.attachedImage} ${previewImage.name}` : ""}
      />
    </div>
  );
}
